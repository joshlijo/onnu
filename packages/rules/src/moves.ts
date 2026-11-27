import type { CardId, Colour } from "./cards"
import type { PlayerId } from "./state"

// For "catch", playerId is the catcher.
export type Move =
  | { type: "play"; playerId: PlayerId; cardId: CardId; colour?: Colour }
  | { type: "draw"; playerId: PlayerId }
  | { type: "pass"; playerId: PlayerId }
  | { type: "take-stack"; playerId: PlayerId }
  | { type: "call-onnu"; playerId: PlayerId }
  | { type: "catch"; playerId: PlayerId }
