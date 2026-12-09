import type { PlayerId, PlayerView, RoomRules, SpectatorView } from "@onnu/rules"
import type { ErrorCode } from "./errors"
import type { GameEvent } from "./game-event"

export type Phase = "lobby" | "playing" | "finished"

// D63: here is true while at least one of the member's sockets has a visible page.
export type MemberSummary = { id: PlayerId; name: string; avatar: string; here: boolean }

// D41: names, avatars and seating; sent on join and on any change.
// D162: wins counts the room's finished games per seated player, zero included.
export type RoomFrame = {
  type: "room"
  hostId: PlayerId
  seats: MemberSummary[]
  waiting: MemberSummary[]
  rules: RoomRules
  phase: Phase
  wins: Record<PlayerId, number>
}

// D29, D39: a seat gets its own PlayerView, everyone else the SpectatorView. Never GameState.
// D102: game is the Room's game number, so a device can tell one game from the next.
export type StateFrame = {
  type: "state"
  seq: number
  game: number
  event: GameEvent | null
} & ({ role: "seat"; view: PlayerView } | { role: "spectator"; view: SpectatorView })

// roomId only with game_already_open (D36).
export type ErrorFrame = {
  type: "error"
  code: ErrorCode
  roomId?: string
}

export type ServerFrame = RoomFrame | StateFrame | ErrorFrame
