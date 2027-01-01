import {
  HAND_SIZE_THAT_THROWS,
  HAND_SIZE_THAT_TRADES,
  isWild,
  type Card,
  type PlayerId,
  type PlayerView,
} from "@onnu/rules"
import { opponentsClockwise } from "./opponent-order"

// D256: from this many Unmaiya? in hand, one may go out as a plain wild.
const UNMAIYA_PAIR = 2

// D208: every wild asks for a colour, except one that wins. Unmaiya? answering a Neraiya
// still asks, because whether it wins is secret until it is played.
export function needsColour(card: Card, view: PlayerView): boolean {
  if (!isWild(card)) return false
  const wins = view.hand.length === 1 && !(card.kind === "unmaiya" && view.stack !== null)
  return !wins
}

export function needsThrow(card: Card, view: PlayerView): boolean {
  return card.kind === "kovam" && view.hand.length >= HAND_SIZE_THAT_THROWS
}

// D205: the next seat in the direction of play.
export function throwTarget(view: PlayerView): PlayerId {
  const seats = view.players.length
  const mine = view.players.findIndex((player) => player.id === view.me)
  return view.players[(mine + view.direction + seats) % seats]?.id ?? view.me
}

// D272: everyone else, in the same order as the chips on the table (D252).
export function swapTargets(view: PlayerView): PlayerView["players"] {
  return opponentsClockwise(view.players, view.me, view.direction)
}

// D258: a swap played as the last card trades nothing.
function trades(card: Card, view: PlayerView): boolean {
  return card.kind === "swap" && view.hand.length >= HAND_SIZE_THAT_TRADES
}

export function needsSwapTarget(card: Card, view: PlayerView): boolean {
  return trades(card, view) && swapTargets(view).length > 1
}

// D257: with two players nobody is asked; the other player is the target.
export function soleSwapTarget(card: Card, view: PlayerView): PlayerId | null {
  const [only, ...rest] = swapTargets(view)
  return trades(card, view) && only !== undefined && rest.length === 0 ? only.id : null
}

// D290: how many Unmaiya? I hold, when holding that many is why one can be played; null otherwise.
export function pairWildCount(view: PlayerView): number | null {
  const myTurn = view.status === "playing" && view.turn === view.me
  if (!myTurn || view.stack !== null) return null
  const held = view.hand.filter((card) => card.kind === "unmaiya")
  const canPlayOne = held.some((card) => view.playableCardIds.includes(card.id))
  return held.length >= UNMAIYA_PAIR && canPlayOne ? held.length : null
}
