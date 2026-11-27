import { isRecord, toPlayerView, toSpectatorView, type GameState, type PlayerId } from "@onnu/rules"
import type { GameEvent } from "./game-event"
import type { RoomStore } from "./room-store"
import type { ErrorFrame, MemberSummary, ServerFrame, StateFrame } from "./server-frames"

// The hibernation attachment: who proved their token on this socket (D35).
type Session = { playerId: PlayerId }

export function sessionOf(socket: WebSocket): Session | null {
  const value: unknown = socket.deserializeAttachment()
  return isRecord(value) && typeof value.playerId === "string" ? { playerId: value.playerId } : null
}

export function send(socket: WebSocket, frame: ServerFrame): void {
  try {
    socket.send(JSON.stringify(frame))
  } catch {
    // A socket that closed mid-send misses this frame; its next hello gets the current state.
  }
}

export function sendError(socket: WebSocket, code: ErrorFrame["code"], roomId?: string): void {
  send(socket, roomId === undefined ? { type: "error", code } : { type: "error", code, roomId })
}

// Only sockets that proved a token hear anything about the room.
function sessions(ctx: DurableObjectState): { socket: WebSocket; session: Session }[] {
  return ctx.getWebSockets().flatMap((socket) => {
    const session = sessionOf(socket)
    return session === null ? [] : [{ socket, session }]
  })
}

export function sendRoom(ctx: DurableObjectState, store: RoomStore): void {
  const room = store.readRoom()
  if (room === null) return
  const summary = (role: string): MemberSummary[] =>
    store
      .members()
      .filter((member) => member.role === role)
      .map(({ id, name, avatar }) => ({ id, name, avatar }))
  const frame: ServerFrame = {
    type: "room",
    hostId: room.hostId,
    seats: summary("seat"),
    waiting: summary("waiting"),
    rules: room.rules,
    phase: room.phase,
  }
  for (const { socket } of sessions(ctx)) send(socket, frame)
}

// D29, D39: a seat gets its own PlayerView, anyone else the SpectatorView. Never GameState.
export function stateFrameFor(
  game: GameState,
  seq: number,
  playerId: PlayerId,
  event: GameEvent | null
): StateFrame | null {
  const seat = toPlayerView(game, playerId)
  if (seat !== null) return { type: "state", seq, event, role: "seat", view: seat }
  const spectator = toSpectatorView(game)
  return spectator === null
    ? null
    : { type: "state", seq, event, role: "spectator", view: spectator }
}

export function sendState(
  ctx: DurableObjectState,
  store: RoomStore,
  event: GameEvent | null
): void {
  const game = store.readGame()
  const room = store.readRoom()
  if (game === null || room === null) return
  for (const { socket, session } of sessions(ctx)) {
    const frame = stateFrameFor(game, room.seq, session.playerId, event)
    if (frame !== null) send(socket, frame)
  }
}
