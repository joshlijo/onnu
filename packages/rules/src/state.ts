import type { Card, CardId, Colour, RoomRules } from "./cards"

export type PlayerId = string

// A Konjo/Neraiya stack facing `turn`. `from` is who sent it; `bounced` after Addi venuma (D8).
export type StackState = { count: number; from: PlayerId; bounced: boolean }

// D7: open after a play leaves `playerId` on one card, until the next move.
export type OnnuWindow = { playerId: PlayerId; called: boolean }

// The cards that can force you to take: D197.
export type ForcedReason = "addi-venuma" | "konjo" | "neraiya" | "kovam"

// D197, D209: cards waiting for `playerId` to tap Take. `held` is the thrown card of a
// Kovam; otherwise it is empty and `count` cards are drawn at the tap. `keepsTurn` says
// whether the turn is still theirs afterwards.
export type WaitingTake = {
  playerId: PlayerId
  reason: ForcedReason
  count: number
  held: Card[]
  keepsTurn: boolean
}

// D200: what the table sees of a waiting take. Never the held cards.
export type TakeView = Omit<WaitingTake, "held">

// Why cards arrived while your turn was not next (D198).
export type NoticeReason = "caught" | "bluff-caught" | "honest-call"

// D198: shown to `playerId` until they tap OK.
export type Notice = { playerId: PlayerId; reason: NoticeReason; count: number }

// A notice as its own player sees it.
export type NoticeView = Omit<Notice, "playerId">

// D214: one seat's fun stats for this game. Never in a view.
export type Tally = { biggestStack: number; mostDrawn: number; timesCaught: number }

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
  take: WaitingTake | null
  notices: Notice[] // unread, oldest first
  tallies: Record<PlayerId, Tally> // one per seat (D214)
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
