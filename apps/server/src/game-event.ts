import {
  isWild,
  type Card,
  type Colour,
  type GameState,
  type Move,
  type PlayerId,
} from "@onnu/rules"

// D41: a safe summary of what just happened. Only `played` names a card, and that card is
// public on the pile; draws carry counts only.
export type GameEvent =
  | { kind: "dealt"; firstPlayerId: PlayerId }
  | { kind: "played"; by: PlayerId; card: Card; colour: Colour | null }
  | { kind: "drew"; by: PlayerId; count: number }
  | { kind: "passed"; by: PlayerId }
  | { kind: "took-stack"; by: PlayerId; count: number }
  | { kind: "called-onnu"; by: PlayerId }
  | { kind: "caught"; by: PlayerId; target: PlayerId; count: number }

function handSize(state: GameState, playerId: PlayerId): number {
  return state.players.find((player) => player.id === playerId)?.hand.length ?? 0
}

function gained(before: GameState, after: GameState, playerId: PlayerId): number {
  return handSize(after, playerId) - handSize(before, playerId)
}

// `after` is the state applyMove returned for `move` from `before`. Null only for a pair
// applyMove never returns (a play with no top card, a catch with no Onnu window).
export function eventFor(before: GameState, after: GameState, move: Move): GameEvent | null {
  const by = move.playerId
  switch (move.type) {
    case "play": {
      const top = after.discardPile.at(-1)
      if (top === undefined) return null
      return {
        kind: "played",
        by,
        card: { ...top },
        colour: isWild(top) ? after.activeColour : null,
      }
    }
    case "draw":
      return { kind: "drew", by, count: gained(before, after, by) }
    case "pass":
      return { kind: "passed", by }
    case "take-stack":
      return { kind: "took-stack", by, count: gained(before, after, by) }
    case "call-onnu":
      return { kind: "called-onnu", by }
    case "catch": {
      const target = before.onnu?.playerId
      if (target === undefined) return null
      return { kind: "caught", by, target, count: gained(before, after, target) }
    }
  }
}
