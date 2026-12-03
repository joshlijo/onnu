import { DurableObject } from "cloudflare:workers"
import { DIRECTORY_NAME, ID_BYTES, TOKEN_BYTES } from "./constants"
import { randomId, sha256Hex } from "./crypto"
import { migrateDirectory } from "./directory-schema"
import { deletePush, pingPlayer, pushConfigFrom, savePush, type PushConfig } from "./directory-push"
import type { LinkCode, Phase, PingPayload, PushKey, PushSubscriptionBody } from "@onnu/protocol"
import { createLinkCode, takeLinkCode } from "./directory-link"
import { listedRoomIds, recordMembership, setRoomPhase } from "./directory-rooms"
import { logPush, pushLogLine } from "./push/push-log"

export type Player = { id: string; name: string; avatar: string }

type ClaimResult = { ok: true } | { ok: false; roomId: string }

// What a Room asks of the Directory. A field on Room holds it, so tests can swap in one
// that fails (A8).
export type DirectoryCalls = {
  findPlayer(tokenHash: string): Promise<Player | null>
  enterRoom(tokenHash: string, roomId: string, phase: Phase): Promise<Player | null>
  claimSet(setKey: string, roomId: string): Promise<ClaimResult>
  releaseSet(setKey: string, roomId: string): Promise<void>
  ping(playerId: string, payload: PingPayload): Promise<void>
}

export function directory(env: Env) {
  return env.DIRECTORY.get(env.DIRECTORY.idFromName(DIRECTORY_NAME))
}

export function directoryCalls(env: Env): DirectoryCalls {
  const stub = directory(env)
  return {
    findPlayer: (tokenHash) => stub.findPlayer(tokenHash),
    enterRoom: (tokenHash, roomId, phase) => stub.enterRoom(tokenHash, roomId, phase),
    claimSet: (setKey, roomId) => stub.claimSet(setKey, roomId),
    releaseSet: (setKey, roomId) => stub.releaseSet(setKey, roomId),
    ping: (playerId, payload) => stub.ping(playerId, payload),
  }
}

// D35: a token is looked up only by its hash.
export async function playerFor(token: string, calls: DirectoryCalls): Promise<Player | null> {
  return calls.findPlayer(await sha256Hex(token))
}

// D89: a Room's hello finds its player and records the membership in one call.
export async function enterRoomAs(
  token: string,
  roomId: string,
  phase: Phase,
  calls: DirectoryCalls
): Promise<Player | null> {
  return calls.enterRoom(await sha256Hex(token), roomId, phase)
}

// D34: the one object for what spans rooms: players, hashed tokens and D36 claims.
export class Directory extends DurableObject<Env> {
  // D65: the clock is injected like the Room's rng; tests swap it through runInDurableObject.
  now: () => number = () => Date.now()
  // D69: tests swap in their own keys and a fetch that records, so no real push goes out.
  push: () => PushConfig | null = () => pushConfigFrom(this.env)
  pushFetch: typeof fetch = (input, init) => fetch(input, init)
  // D83: tests swap in a recorder to read each push line.
  log: (line: string) => void = logPush

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    migrateDirectory(ctx.storage)
  }

  // D35: the token is returned once and only its SHA-256 is stored. Callers validate input.
  async createPlayer(name: string, avatar: string): Promise<{ playerId: string; token: string }> {
    const playerId = randomId(ID_BYTES)
    const token = await this.addDevice(playerId, { name, avatar })
    return { playerId, token }
  }

  // D77: a new device for a player, with its own 256-bit token. With `newPlayer`, the player
  // row is written in the same transaction as their first device.
  private async addDevice(
    playerId: string,
    newPlayer?: { name: string; avatar: string }
  ): Promise<string> {
    const token = randomId(TOKEN_BYTES)
    const tokenHash = await sha256Hex(token)
    const sql = this.ctx.storage.sql
    const createdAt = this.now()
    this.ctx.storage.transactionSync(() => {
      if (newPlayer !== undefined) {
        sql.exec(
          "INSERT INTO players (id, name, avatar, created_at) VALUES (?, ?, ?, ?)",
          playerId,
          newPlayer.name,
          newPlayer.avatar,
          createdAt
        )
      }
      sql.exec(
        "INSERT INTO devices (token_hash, player_id, created_at) VALUES (?, ?, ?)",
        tokenHash,
        playerId,
        createdAt
      )
    })
    return token
  }

  // D76: a five-minute, single-use code for linking another device to this player.
  createLinkCode(playerId: string): Promise<LinkCode> {
    return createLinkCode(this.ctx.storage.sql, playerId, this.now())
  }

  // D76: a used, expired or unknown code gives null; a good one gives the new device's token.
  async redeemLinkCode(code: string): Promise<{ playerId: string; token: string } | null> {
    const playerId = await takeLinkCode(this.ctx.storage.sql, code, this.now())
    return playerId === null ? null : { playerId, token: await this.addDevice(playerId) }
  }

  findPlayer(tokenHash: string): Player | null {
    const [row] = this.ctx.storage.sql
      .exec<Player>(
        `SELECT players.id, players.name, players.avatar FROM devices
          JOIN players ON players.id = devices.player_id WHERE devices.token_hash = ?`,
        tokenHash
      )
      .toArray()
    return row ?? null
  }

  // D89: one transaction, so a known player always leaves a membership and an unknown
  // token leaves nothing.
  enterRoom(tokenHash: string, roomId: string, phase: Phase): Player | null {
    return this.ctx.storage.transactionSync(() => {
      const player = this.findPlayer(tokenHash)
      if (player !== null) {
        recordMembership(this.ctx.storage.sql, roomId, player.id, phase, this.now())
      }
      return player
    })
  }

  listedRooms(playerId: string): string[] {
    return listedRoomIds(this.ctx.storage.sql, playerId, this.now())
  }

  // D36: succeeds when the set is free or already held by this room, so a retry is harmless.
  // No await between the read and the write, so two claims cannot interleave.
  claimSet(setKey: string, roomId: string): ClaimResult {
    const sql = this.ctx.storage.sql
    const [held] = sql
      .exec<{ room_id: string }>("SELECT room_id FROM open_games WHERE set_key = ?", setKey)
      .toArray()
    if (held !== undefined && held.room_id !== roomId) return { ok: false, roomId: held.room_id }
    if (held === undefined) {
      sql.exec(
        "INSERT INTO open_games (set_key, room_id, claimed_at) VALUES (?, ?, ?)",
        setKey,
        roomId,
        this.now()
      )
    }
    setRoomPhase(sql, roomId, "playing", this.now())
    return { ok: true }
  }

  // Deletes only this room's claim; a claim that is gone is a no-op.
  releaseSet(setKey: string, roomId: string): void {
    const sql = this.ctx.storage.sql
    sql.exec("DELETE FROM open_games WHERE set_key = ? AND room_id = ?", setKey, roomId)
    setRoomPhase(sql, roomId, "finished", this.now())
  }

  // D72, A13: what the browser subscribes with; null while pings are not set up.
  pushKey(): PushKey | null {
    const config = this.push()
    return config === null ? null : { publicKey: config.keys.publicKey }
  }

  // D70: the body was checked by the HTTP layer; the token hash names this device.
  savePush(tokenHash: string, body: PushSubscriptionBody): void {
    savePush(this.ctx.storage.sql, tokenHash, body, this.now())
  }

  deletePush(tokenHash: string): void {
    deletePush(this.ctx.storage.sql, tokenHash)
  }

  // D69: best effort. A Room never waits on a push service's failure. D83: one log line.
  async ping(playerId: string, payload: PingPayload): Promise<void> {
    const config = this.push()
    if (config === null) {
      this.log(pushLogLine(payload.kind, null))
      return
    }
    const sends = await pingPlayer(this.ctx.storage.sql, playerId, payload, {
      ...config,
      now: this.now(),
      fetchFn: this.pushFetch,
    })
    this.log(pushLogLine(payload.kind, sends))
  }
}
