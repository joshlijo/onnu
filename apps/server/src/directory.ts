import { DurableObject } from "cloudflare:workers"
import { EDIT_ROOMS_LIMIT, ID_BYTES, TOKEN_BYTES } from "./constants"
import { randomId, sha256Hex } from "./crypto"
import { migrateDirectory } from "./directory-schema"
import { deletePush, pingPlayer, pushConfigFrom, savePush, type PushConfig } from "./directory-push"
import type {
  LinkCode,
  Pair,
  Phase,
  PingPayload,
  PushKey,
  PushSubscriptionBody,
  WelcomeAccepted,
} from "@onnu/protocol"
import { createLinkCode, takeLinkCode } from "./directory-link"
import {
  createWelcome,
  openWelcome,
  useWelcome,
  type OpenWelcome,
  type WelcomeUse,
} from "./directory-welcome"
import { claimSet, releaseSet, type ClaimResult } from "./directory-claims"
import { pairedAt, pairFor, partnerOf, pingName, setPetName } from "./directory-pair"
import { dealtRoomsOf, listedRoomIds, recordMembership, roomsOf } from "./directory-rooms"
import { logPush, pushLogLine } from "./push/push-log"

export type Player = { id: string; name: string; avatar: string }

function welcomeKeyFrom(env: Env): string | null {
  const key: unknown = Reflect.get(env, "WELCOME_KEY")
  return typeof key === "string" && key !== "" ? key : null
}

// D34: the one object for what spans rooms: players, hashed tokens and D36 claims.
export class Directory extends DurableObject<Env> {
  // D65: the clock is injected like the Room's rng; tests swap it through runInDurableObject.
  now: () => number = () => Date.now()
  // D69: tests swap in their own keys and a fetch that records, so no real push goes out.
  push: () => PushConfig | null = () => pushConfigFrom(this.env)
  pushFetch: typeof fetch = (input, init) => fetch(input, init)
  // D176: the Worker secret; null while it is not set, which refuses every link.
  welcomeKey: () => string | null = () => welcomeKeyFrom(this.env)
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

  createWelcome(key: string, code: string): Promise<string | null> {
    return createWelcome(
      this.ctx.storage.sql,
      { key, code, expected: this.welcomeKey() },
      this.now()
    )
  }

  openWelcome(token: string, claim: string): Promise<OpenWelcome | null> {
    return openWelcome(this.ctx.storage.sql, token, claim)
  }

  useWelcome(input: WelcomeUse): Promise<WelcomeAccepted | null> {
    return useWelcome(this.ctx.storage, input, this.now())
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

  // D174: callers validate input. Returns the rooms whose copy of this player is now old.
  editPlayer(
    playerId: string,
    name: string,
    avatar: string,
    petName: string | null = null
  ): string[] {
    const sql = this.ctx.storage.sql
    sql.exec("UPDATE players SET name = ?, avatar = ? WHERE id = ?", name, avatar, playerId)
    if (petName !== null) setPetName(sql, playerId, petName)
    return roomsOf(sql, playerId, EDIT_ROOMS_LIMIT)
  }

  pairFor(playerId: string): Pair | null {
    return pairFor(this.ctx.storage.sql, playerId)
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

  // D180: what GET /api/score needs: which rooms to ask, from when, and your partner.
  scoreRooms(playerId: string) {
    const sql = this.ctx.storage.sql
    return {
      roomIds: dealtRoomsOf(sql, playerId),
      since: pairedAt(sql),
      partner: partnerOf(sql, playerId),
    }
  }

  // D36: succeeds when the set is free or already held by this room, so a retry is harmless.
  claimSet(setKey: string, roomId: string): ClaimResult {
    return claimSet(this.ctx.storage.sql, setKey, roomId, this.now())
  }

  // Deletes only this room's claim; a claim that is gone is a no-op.
  releaseSet(setKey: string, roomId: string): void {
    releaseSet(this.ctx.storage.sql, setKey, roomId, this.now())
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
  async ping(playerId: string, payload: PingPayload, actorId: string | null = null): Promise<void> {
    const config = this.push()
    if (config === null) {
      this.log(pushLogLine(payload.kind, null))
      return
    }
    const sql = this.ctx.storage.sql
    const actorName = pingName(sql, playerId, actorId, payload.actorName)
    const sends = await pingPlayer(
      sql,
      playerId,
      { ...payload, actorName },
      {
        ...config,
        now: this.now(),
        fetchFn: this.pushFetch,
      }
    )
    this.log(pushLogLine(payload.kind, sends))
  }
}
