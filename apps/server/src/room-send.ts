import { toPlayerView, toSpectatorView, type GameState, type PlayerId } from "@onnu/rules"
import { herePlayers, sessions } from "./room-presence"
import type { RoomStore } from "./room-store"
import type { ErrorFrame, GameEvent, MemberSummary, ServerFrame, StateFrame } from "@onnu/protocol"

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

export function sendRoom(
  ctx: DurableObjectState,
  store: RoomStore,
  now: number,
  closing?: WebSocket
): void {
  const room = store.readRoom()
  if (room === null) return
  const here = herePlayers(ctx, now, closing)
  const summary = (role: string): MemberSummary[] =>
    store
      .members()
      .filter((member) => member.role === role)
      .map(({ id, name, avatar }) => ({ id, name, avatar, here: here.has(id) }))
  const seats = summary("seat")
  const frame: ServerFrame = {
    type: "room",
    hostId: room.hostId,
    seats,
    waiting: summary("waiting"),
    rules: room.rules,
    phase: room.phase,
    wins: store.wins(seats.map((seat) => seat.id)),
  }
  for (const { socket } of sessions(ctx, closing)) send(socket, frame)
}

// D29, D39: a seat gets its own PlayerView, anyone else the SpectatorView. Never GameState.
export function stateFrameFor(
  game: GameState,
  seq: number,
  gameNumber: number,
  playerId: PlayerId,
  event: GameEvent | null
): StateFrame | null {
  const seat = toPlayerView(game, playerId)
  if (seat !== null) {
    return { type: "state", seq, game: gameNumber, event, role: "seat", view: seat }
  }
  const spectator = toSpectatorView(game)
  return spectator === null
    ? null
    : { type: "state", seq, game: gameNumber, event, role: "spectator", view: spectator }
}

// `only` limits the frame to one player, for a change nobody else can see.
export function sendState(
  ctx: DurableObjectState,
  store: RoomStore,
  event: GameEvent | null,
  only?: PlayerId
): void {
  const game = store.readGame()
  const room = store.readRoom()
  if (game === null || room === null) return
  for (const { socket, session } of sessions(ctx)) {
    if (only !== undefined && session.playerId !== only) continue
    const frame = stateFrameFor(game, room.seq, room.gameNumber, session.playerId, event)
    if (frame !== null) send(socket, frame)
  }
}
