import type { Card, Colour, PlayerId } from "@onnu/rules"

// D41: a safe summary of what just happened. Only `played` names a card, and that card is
// public on the pile; draws carry counts only.
export type GameEvent =
  | { kind: "dealt"; firstPlayerId: PlayerId }
  | { kind: "played"; by: PlayerId; card: Card; colour: Colour | null; called: boolean }
  | { kind: "drew"; by: PlayerId; count: number }
  | { kind: "passed"; by: PlayerId }
  | { kind: "took-stack"; by: PlayerId; count: number }
  | { kind: "called-onnu"; by: PlayerId }
  | { kind: "caught"; by: PlayerId; target: PlayerId; count: number }
