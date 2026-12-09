import type { Card, CardId, Colour, RoomRules } from "./cards"

export type PlayerId = string

// A Konjo/Neraiya stack facing `turn`. `from` is who sent it; `bounced` after Addi venuma (D8).
export type StackState = { count: number; from: PlayerId; bounced: boolean }

// D7: open after a play leaves `playerId` on one card, until the next move.
export type OnnuWindow = { playerId: PlayerId; called: boolean }

// D40: "dead" when every seat in a row drew nothing from two empty piles. D66: "expired"
// when nobody moved for 72 hours. D87: "ended" when the host ended the game.
export type EndReason = "won" | "dead" | "expired" | "ended"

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
  emptyDraws: number // D40: turn moves in a row that should have drawn but got nothing
  // D152: set when a fresh Neraiya faces `turn`: true if its player still held a legal card.
  // Null otherwise. Never in a view (D29).
  neraiyaBluff: boolean | null
  status: "playing" | "finished"
  winner: PlayerId | null // null after a dead game with a tie for the fewest cards
  endReason: EndReason | null // null while playing
}
