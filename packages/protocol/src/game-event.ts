import type { Card, Colour, ForcedReason, PlayerId } from "@onnu/rules"

// D41: a safe summary of what just happened. An event names a card only when that card is public
// on the pile; draws and trades carry counts only.
export type GameEvent =
  | { kind: "dealt"; firstPlayerId: PlayerId }
  | { kind: "played"; by: PlayerId; card: Card; colour: Colour | null; called: boolean }
  | { kind: "drew"; by: PlayerId; count: number }
  | { kind: "passed"; by: PlayerId }
  | { kind: "took-stack"; by: PlayerId; count: number }
  // D197: `by` tapped Take on the cards a card forced on them.
  | { kind: "took"; by: PlayerId; reason: ForcedReason; count: number }
  | { kind: "called-onnu"; by: PlayerId }
  | { kind: "caught"; by: PlayerId; target: PlayerId; count: number }
  // D155, A38: `by` played Unmaiya? against the Neraiya `target` played. `card` is the public
  // pile top; `count` is what the loser drew. Never a hand, never the stored flag.
  | {
      kind: "challenged"
      by: PlayerId
      target: PlayerId
      bluff: boolean
      card: Card
      colour: Colour
      count: number
      called: boolean // a call-play that left the caller on one card (A39)
    }
  // D261: `by` traded whole hands with `target`. `card` is the public pile top; the counts are
  // the two new hand sizes. Never a card from either hand.
  | {
      kind: "swapped"
      by: PlayerId
      target: PlayerId
      card: Card
      colour: Colour
      byCount: number
      targetCount: number
      called: boolean
    }
