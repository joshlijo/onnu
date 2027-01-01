import type { Card } from "./cards"
import type { RuleErrorCode } from "./errors"
import type { GameState, PlayerId } from "./state"
import { endTurn, seatAfter } from "./turn-order"

// D258: with no other card in hand there is nothing to trade, so a last swap is a plain wild.
const HAND_SIZE_THAT_TRADES = 2

// D257, D261: a swap names who to trade with exactly when there is a hand to trade, and
// nothing else ever does. `hand` is the mover's hand before the card leaves it.
export function swapError(
  state: GameState,
  moverId: PlayerId,
  card: Card,
  hand: readonly Card[],
  swapWith: PlayerId | undefined
): RuleErrorCode | null {
  const trades = card.kind === "swap" && hand.length >= HAND_SIZE_THAT_TRADES
  if (swapWith === undefined) return trades ? "swap_target_required" : null
  const seated = state.players.some((player) => player.id === swapWith)
  return trades && seated && swapWith !== moverId ? null : "swap_target_invalid"
}

// Mutates the draft. D257: whole hands change places, and the seat after the mover plays next,
// whoever they swapped with.
export function applySwap(
  draft: GameState,
  moverId: PlayerId,
  swapWith: PlayerId | undefined
): void {
  const mover = draft.players.find((player) => player.id === moverId)
  const target = draft.players.find((player) => player.id === swapWith)
  if (mover !== undefined && target !== undefined) {
    const given = mover.hand
    mover.hand = target.hand
    target.hand = given
  }
  endTurn(draft, seatAfter(draft, moverId, 1))
}
