import { isWild, type Card, type GameState, type Move, type PlayerId } from "@onnu/rules"
import type { GameEvent } from "@onnu/protocol"

type PlayMove = Extract<Move, { type: "play" }>

// D41: `GameEvent` (in @onnu/protocol) is a safe summary of what just happened. An event names
// a card only when that card is public on the pile; draws and trades carry counts only.

function handSize(state: GameState, playerId: PlayerId): number {
  return state.players.find((player) => player.id === playerId)?.hand.length ?? 0
}

function gained(before: GameState, after: GameState, playerId: PlayerId): number {
  return handSize(after, playerId) - handSize(before, playerId)
}

// D155: the Unmaiya? answer to the Neraiya `before` held. The loser is the Neraiya player
// on a bluff and the caller otherwise; the caller's own played card is added back to its gain.
function challengeEvent(before: GameState, after: GameState, by: PlayerId): GameEvent | null {
  const top = after.discardPile.at(-1)
  if (top === undefined || before.stack === null || before.neraiyaBluff === null) return null
  const target = before.stack.from
  const bluff = before.neraiyaBluff
  const count = bluff ? gained(before, after, target) : gained(before, after, by) + 1
  return {
    kind: "challenged",
    by,
    target,
    bluff,
    card: { ...top },
    colour: after.activeColour,
    count,
    called: after.onnu?.playerId === by && after.onnu.called,
  }
}

// D261: the trade the move asked for, told in hand sizes. Null when the play was no trade: any
// other card, or a swap that went out as a last card (D258).
function swappedEvent(after: GameState, top: Card, move: PlayMove): GameEvent | null {
  if (top.kind !== "swap" || move.swapWith === undefined) return null
  return {
    kind: "swapped",
    by: move.playerId,
    target: move.swapWith,
    card: { ...top },
    colour: after.activeColour,
    byCount: handSize(after, move.playerId),
    targetCount: handSize(after, move.swapWith),
    called: move.call === true,
  }
}

// `after` is the state applyMove returned for `move` from `before`. Null only for a pair
// applyMove never returns (a play with no top card, a catch with no Onnu window), and for an OK.
export function eventFor(before: GameState, after: GameState, move: Move): GameEvent | null {
  const by = move.playerId
  switch (move.type) {
    case "play": {
      const top = after.discardPile.at(-1)
      if (top === undefined) return null
      if (top.kind === "unmaiya" && before.stack !== null) return challengeEvent(before, after, by)
      const swapped = swappedEvent(after, top, move)
      if (swapped !== null) return swapped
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
    case "take":
      if (before.take === null) return null
      return { kind: "took", by, reason: before.take.reason, count: gained(before, after, by) }
    // D198: reading a notice changes nothing anyone else can see.
    case "ok":
      return null
    case "call-onnu":
      return { kind: "called-onnu", by }
    case "catch": {
      const target = before.onnu?.playerId
      if (target === undefined) return null
      return { kind: "caught", by, target, count: gained(before, after, target) }
    }
  }
}
