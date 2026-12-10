import { DurableObject } from "cloudflare:workers"
import type { PlayerId, Rng } from "@onnu/rules"
import type { ClientFrame } from "@onnu/protocol"
import { parseClientFrame } from "./client-frames"
import {
  CLOSE_ROOM_NOT_FOUND,
  CLOSE_UNAUTHENTICATED,
  HEARTBEAT_REQUEST,
  HEARTBEAT_RESPONSE,
} from "./constants"
import { cryptoRng } from "./crypto"
import type { Player } from "./directory"
import { directoryCalls, enterRoomAs, type DirectoryCalls } from "./directory-calls"
import { handleMove } from "./room-game"
import { endGame, rematch, setRules, start, type RoomDeps } from "./room-lobby"
import { migrateRoom } from "./room-schema"
import { joinOnce } from "./room-join"
import { herePlayers, samePlayers, saveSession, sessionOf } from "./room-presence"
import { send, sendError, sendRoom, stateFrameFor } from "./room-send"
import { RoomStore } from "./room-store"
import { roomScore, type RoomScore } from "./room-score"
import { roomSummary, type RoomSummary } from "./room-summary"
import { runAlarm, timersAfterPresence } from "./room-timers"

const SWITCHING_PROTOCOLS = 101

// D34, D36: one object per room link. It holds the members, the game and the results, and
// checks every frame before anything reaches the rules engine.
export class Room extends DurableObject<Env> {
  // D29: crypto only. Tests swap in a seeded rng through runInDurableObject; no frame can.
  rng: Rng = cryptoRng
  // The real Directory; tests swap in one that fails, the same way (A8).
  directory: (env: Env) => DirectoryCalls = directoryCalls
  // D65: the clock, swapped the same way so tests move time.
  now: () => number = () => Date.now()
  private readonly store: RoomStore

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    this.store = new RoomStore(ctx.storage)
    // Only a created room has tables, so a guessed link stores nothing (D36).
    if (this.store.isCreated()) migrateRoom(ctx.storage.sql)
    // A15: answered by the runtime, so a heartbeat never wakes or bills this object.
    ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair(HEARTBEAT_REQUEST, HEARTBEAT_RESPONSE)
    )
  }

  // Called once by POST /api/rooms. A second call changes nothing.
  create(roomId: string, hostId: PlayerId): { ok: boolean } {
    migrateRoom(this.ctx.storage.sql)
    return { ok: this.store.createRoom(roomId, hostId) }
  }

  // D177: a room made by a welcome link, with both of them already in their seats.
  createPair(roomId: string, host: Player, guest: Player): void {
    this.create(roomId, host.id)
    const now = this.now()
    this.store.addMember(host, "seat", now)
    this.store.addMember(guest, "seat", now)
  }

  // D90: "Your games" asks each listed room about one player.
  summaryFor(playerId: string): RoomSummary | null {
    return roomSummary(this.store, playerId)
  }

  // D180: the score asks each dealt room for one player's finished games.
  scoreFor(playerId: string, since: number): RoomScore {
    return roomScore(this.store, this.ctx.storage.sql, playerId, since)
  }

  // D174: the player edited themselves. A room that never had them changes nothing.
  updateMember(player: Player): void {
    if (this.store.isCreated() && this.store.updateMember(player)) {
      sendRoom(this.ctx, this.store, this.now())
    }
  }

  override fetch(): Response {
    const pair = new WebSocketPair()
    // Hibernation API: the runtime keeps the socket, not this instance.
    this.ctx.acceptWebSocket(pair[1])
    // D36: a room never created refuses every socket, so a guessed link starts nothing.
    if (this.store.readRoom() === null) {
      sendError(pair[1], "room_not_found")
      pair[1].close(CLOSE_ROOM_NOT_FOUND, "room_not_found")
    }
    return new Response(null, { status: SWITCHING_PROTOCOLS, webSocket: pair[0] })
  }

  override async webSocketMessage(socket: WebSocket, message: string | ArrayBuffer): Promise<void> {
    const frame = parseClientFrame(message)
    const session = sessionOf(socket)
    if (frame?.type === "hello") {
      await this.hello(socket, frame.token)
      return
    }
    // D35: the first frame must be a hello.
    if (session === null) {
      sendError(socket, "bad_message")
      socket.close(CLOSE_UNAUTHENTICATED, "hello first")
      return
    }
    if (frame === null) {
      sendError(socket, "bad_message")
      return
    }
    // D63: presence only decides pings and the dot; it never reaches the game.
    if (frame.type === "presence") {
      const now = this.now()
      const before = herePlayers(this.ctx, now)
      saveSession(socket, { playerId: session.playerId, visible: frame.visible, seenAt: now })
      await this.presenceChanged(before, herePlayers(this.ctx, now))
      return
    }
    const error = await this.act(frame, session.playerId)
    if (error !== null) sendError(socket, error.code, error.roomId)
  }

  // D63: a closed socket is away, even when its page never said it was hidden.
  // The runtime may already have dropped the socket from getWebSockets, so whether it was
  // here comes from its own attachment.
  override async webSocketClose(socket: WebSocket): Promise<void> {
    const now = this.now()
    const before = herePlayers(this.ctx, now)
    const closing = sessionOf(socket)
    if (closing?.visible === true) before.add(closing.playerId)
    await this.presenceChanged(before, herePlayers(this.ctx, now, socket), socket)
  }

  // A broken socket is as gone as a closed one; the runtime may report either.
  override async webSocketError(socket: WebSocket): Promise<void> {
    await this.webSocketClose(socket)
  }

  override async alarm(): Promise<void> {
    await runAlarm(this.deps())
  }

  // The room frame carries here, so it is re-sent only when someone arrived or left; then
  // anything owed goes to whoever is now away (D67).
  private async presenceChanged(
    before: Set<PlayerId>,
    after: Set<PlayerId>,
    closing?: WebSocket
  ): Promise<void> {
    if (samePlayers(before, after)) return
    sendRoom(this.ctx, this.store, this.now(), closing)
    await timersAfterPresence(this.deps(), closing)
  }

  private deps(): RoomDeps {
    return {
      ctx: this.ctx,
      directory: this.directory(this.env),
      store: this.store,
      rng: this.rng,
      now: this.now,
    }
  }

  private act(frame: Exclude<ClientFrame, { type: "hello" | "presence" }>, playerId: PlayerId) {
    switch (frame.type) {
      case "set-rules":
        return Promise.resolve(setRules(this.deps(), playerId, frame.rules))
      case "start":
        return start(this.deps(), playerId)
      case "move":
        return handleMove(this.deps(), frame.move, playerId)
      case "rematch":
        return rematch(this.deps(), playerId)
      case "end-game":
        return endGame(this.deps(), playerId)
    }
  }

  // D35, D43: prove the token, join once, then get the room and, if dealt, the state. Inside
  // blockConcurrencyWhile, so frames sent right after a hello wait until it has landed.
  private hello(socket: WebSocket, token: string): Promise<void> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const room = this.store.readRoom()
      if (room === null) {
        socket.close(CLOSE_ROOM_NOT_FOUND, "room_not_found")
        return
      }
      // A8: a Directory that fails costs a retry; the socket stays open.
      const player = await enterRoomAs(
        token,
        room.roomId,
        room.phase,
        this.directory(this.env)
      ).catch(() => undefined)
      if (player === undefined) {
        sendError(socket, "try_again")
        return
      }
      const session = sessionOf(socket)
      if (player === null && session === null) {
        sendError(socket, "unknown_token")
        socket.close(CLOSE_UNAUTHENTICATED, "unknown token")
        return
      }
      // A repeated hello re-syncs its own player only.
      if (player === null || (session !== null && session.playerId !== player.id)) {
        sendError(socket, player === null ? "unknown_token" : "bad_message")
        return
      }
      // D63: a repeated hello keeps this page's visibility; a new session starts away.
      saveSession(socket, {
        playerId: player.id,
        visible: session?.visible ?? false,
        seenAt: this.now(),
      })
      joinOnce(this.store, room.hostId, room.phase, player, this.now())
      // D174: a member who edited themselves while this room missed it.
      this.store.updateMember(player)
      sendRoom(this.ctx, this.store, this.now())
      const game = this.store.readGame()
      const state =
        game === null ? null : stateFrameFor(game, room.seq, room.gameNumber, player.id, null)
      if (state !== null) send(socket, state)
    })
  }
}
