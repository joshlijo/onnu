import type { Card, CardId, Colour, RoomRules } from "./cards"

export type PlayerId = string

// A Konjo/Neraiya stack facing `turn`. `from` is who sent it; `bounced` after Addi venuma (D8).
export type StackState = { count: number; from: PlayerId; bounced: boolean }

// D7: open after a play leaves `playerId` on one card, until the next move.
export type OnnuWindow = { playerId: PlayerId; called: boolean }

export type GameState = {
  rules: RoomRules
  players: { id: PlayerId; hand: Card[] }[] // seat order
  drawPile: Card[] // last element is the top
  discardPile: Card[] // last element is the top card
  activeColour: Colour // the top card's colour, or the colour chosen for a wild
  turn: PlayerId
  direction: 1 | -1
  stack: StackState | null
  silenced: PlayerId | null // D9: limited to numbers on their next turn
  drawnCardId: CardId | null // D1: drawn this turn and playable
  onnu: OnnuWindow | null // D7
  status: "playing" | "finished"
  winner: PlayerId | null
}
