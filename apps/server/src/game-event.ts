import { isWild, type GameState, type Move, type PlayerId } from "@onnu/rules"
import type { GameEvent } from "@onnu/protocol"

// D41: `GameEvent` (in @onnu/protocol) is a safe summary of what just happened. Only `played`
// names a card, and that card is public on the pile; draws carry counts only.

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
        called: move.call === true,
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
