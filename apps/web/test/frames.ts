import { DEFAULT_ROOM_RULES, type Card } from "@onnu/rules"
import type { ErrorCode, ErrorFrame, RoomFrame, StateFrame } from "@onnu/protocol"
import type { PlayerView, SpectatorView } from "@onnu/rules"

// Test fixtures: plain frames as the server sends them. Names and ids are neutral (tests.md).
export const PLAYER_A = { id: "a", name: "Player A", avatar: "cat", here: false }
export const PLAYER_B = { id: "b", name: "Player B", avatar: "dog", here: false }

// The same two as the signed-in player: Me, outside a pair.
export const ME_A = { ...PLAYER_A, pair: null }
export const ME_B = { ...PLAYER_B, pair: null }

export const RED_5: Card = { id: "red-5-1", kind: "number", colour: "red", value: 5 }

export function roomFrame(overrides: Partial<RoomFrame> = {}): RoomFrame {
  return {
    type: "room",
    hostId: "a",
    seats: [PLAYER_A, PLAYER_B],
    waiting: [],
    rules: { ...DEFAULT_ROOM_RULES },
    phase: "lobby",
    wins: {},
    ...overrides,
  }
}

export function playerView(overrides: Partial<PlayerView> = {}): PlayerView {
  return {
    me: "a",
    hand: [],
    playableCardIds: [],
    notices: [],
    drawnCardId: null,
    players: [
      { id: "a", cardCount: 7 },
      { id: "b", cardCount: 7 },
    ],
    topCard: RED_5,
    activeColour: "red",
    drawPileCount: 100,
    turn: "a",
    direction: 1,
    stack: null,
    take: null,
    silenced: null,
    onnu: null,
    rules: { ...DEFAULT_ROOM_RULES },
    status: "playing",
    winner: null,
    endReason: null,
    ...overrides,
  }
}

export function stateFrame(seq: number, view: PlayerView = playerView()): StateFrame {
  return { type: "state", seq, game: 1, event: null, role: "seat", view }
}

export function errorFrame(code: ErrorCode): ErrorFrame {
  return { type: "error", code }
}

export function spectatorView(overrides: Partial<SpectatorView> = {}): SpectatorView {
  const seat = playerView()
  return {
    players: seat.players,
    topCard: seat.topCard,
    activeColour: seat.activeColour,
    drawPileCount: seat.drawPileCount,
    turn: seat.turn,
    direction: seat.direction,
    stack: seat.stack,
    take: seat.take,
    silenced: seat.silenced,
    onnu: seat.onnu,
    rules: seat.rules,
    status: seat.status,
    winner: seat.winner,
    endReason: seat.endReason,
    ...overrides,
  }
}

export function spectatorFrame(seq: number, view: SpectatorView = spectatorView()): StateFrame {
  return { type: "state", seq, game: 1, event: null, role: "spectator", view }
}
