import type {
  PlayerId,
  PlayerView,
  RoomRules,
  RuleErrorCode,
  SetupErrorCode,
  SpectatorView,
} from "@onnu/rules"
import type { ServerErrorCode } from "./errors"
import type { GameEvent } from "./game-event"

export type Phase = "lobby" | "playing" | "finished"

export type MemberSummary = { id: PlayerId; name: string; avatar: string }

// D41: names, avatars and seating; sent on join and on any change.
type RoomFrame = {
  type: "room"
  hostId: PlayerId
  seats: MemberSummary[]
  waiting: MemberSummary[]
  rules: RoomRules
  phase: Phase
}

// D29, D39: a seat gets its own PlayerView, everyone else the SpectatorView. Never GameState.
export type StateFrame = { type: "state"; seq: number; event: GameEvent | null } & (
  { role: "seat"; view: PlayerView } | { role: "spectator"; view: SpectatorView }
)

// roomId only with game_already_open (D36).
export type ErrorFrame = {
  type: "error"
  code: RuleErrorCode | ServerErrorCode | SetupErrorCode
  roomId?: string
}

export type ServerFrame = RoomFrame | StateFrame | ErrorFrame
