import { DurableObject } from "cloudflare:workers"
import { DIRECTORY_NAME, ID_BYTES, TOKEN_BYTES } from "./constants"
import { randomId, sha256Hex } from "./crypto"
import { migrateDirectory } from "./directory-schema"

export type Player = { id: string; name: string; avatar: string }

type ClaimResult = { ok: true } | { ok: false; roomId: string }

// What a Room asks of the Directory. A field on Room holds it, so tests can swap in one
// that fails (A8).
export type DirectoryCalls = {
  findPlayer(tokenHash: string): Promise<Player | null>
  claimSet(setKey: string, roomId: string): Promise<ClaimResult>
  releaseSet(setKey: string, roomId: string): Promise<void>
}

export function directory(env: Env) {
  return env.DIRECTORY.get(env.DIRECTORY.idFromName(DIRECTORY_NAME))
}

export function directoryCalls(env: Env): DirectoryCalls {
  const stub = directory(env)
  return {
    findPlayer: (tokenHash) => stub.findPlayer(tokenHash),
    claimSet: (setKey, roomId) => stub.claimSet(setKey, roomId),
    releaseSet: (setKey, roomId) => stub.releaseSet(setKey, roomId),
  }
}

// D35: a token is looked up only by its hash.
export async function playerFor(token: string, calls: DirectoryCalls): Promise<Player | null> {
  return calls.findPlayer(await sha256Hex(token))
}

// D34: the one object for what spans rooms: players, hashed tokens and D36 claims.
export class Directory extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    migrateDirectory(ctx.storage.sql)
  }

  // D35: the token is returned once and only its SHA-256 is stored. Callers validate input.
  async createPlayer(name: string, avatar: string): Promise<{ playerId: string; token: string }> {
    const playerId = randomId(ID_BYTES)
    const token = randomId(TOKEN_BYTES)
    const tokenHash = await sha256Hex(token)
    this.ctx.storage.sql.exec(
      "INSERT INTO players (id, name, avatar, token_hash, created_at) VALUES (?, ?, ?, ?, ?)",
      playerId,
      name,
      avatar,
      tokenHash,
      Date.now()
    )
    return { playerId, token }
  }

  findPlayer(tokenHash: string): Player | null {
    const [row] = this.ctx.storage.sql
      .exec<Player>("SELECT id, name, avatar FROM players WHERE token_hash = ?", tokenHash)
      .toArray()
    return row ?? null
  }

  // D36: succeeds when the set is free or already held by this room, so a retry is harmless.
  // No await between the read and the write, so two claims cannot interleave.
  claimSet(setKey: string, roomId: string): ClaimResult {
    const sql = this.ctx.storage.sql
    const [held] = sql
      .exec<{ room_id: string }>("SELECT room_id FROM open_games WHERE set_key = ?", setKey)
      .toArray()
    if (held !== undefined) {
      return held.room_id === roomId ? { ok: true } : { ok: false, roomId: held.room_id }
    }
    sql.exec(
      "INSERT INTO open_games (set_key, room_id, claimed_at) VALUES (?, ?, ?)",
      setKey,
      roomId,
      Date.now()
    )
    return { ok: true }
  }

  // Deletes only this room's claim; a claim that is gone is a no-op.
  releaseSet(setKey: string, roomId: string): void {
    this.ctx.storage.sql.exec(
      "DELETE FROM open_games WHERE set_key = ? AND room_id = ?",
      setKey,
      roomId
    )
  }
}
