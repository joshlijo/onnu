import type { Move, RoomRules } from "@onnu/rules"

// Plain Omit over a union keeps only the keys every member shares; this keeps each member.
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

// D41: a move as a client sends it. The server adds playerId from the socket.
export type MoveIntent = DistributiveOmit<Move, "playerId">

export type ClientFrame =
  | { type: "hello"; token: string }
  | { type: "move"; move: MoveIntent }
  | { type: "set-rules"; rules: RoomRules }
  | { type: "start" }
  | { type: "rematch" }
  // D87: the host ends the game for everyone, with no winner.
  | { type: "end-game" }
  // D63: sent after every hello and on every visibilitychange.
  | { type: "presence"; visible: boolean }
