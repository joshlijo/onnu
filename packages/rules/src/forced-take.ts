import type { Card, CardId } from "./cards"
import { drawCards } from "./draw-pile"
import type { RuleErrorCode } from "./errors"
import type { Rng } from "./rng"
import type { GameState, NoticeReason, PlayerId } from "./state"
import { noteDrawn } from "./tally"

// With Kovam gone you keep at least one card, so a throw needs two others (D204).
const HAND_SIZE_THAT_THROWS = 3

// D204: a Kovam names a card to throw exactly when there is one to spare, and nothing
// else ever does.
export function throwError(
  card: Card,
  hand: readonly Card[],
  throwId: CardId | undefined
): RuleErrorCode | null {
  const throws = card.kind === "kovam" && hand.length >= HAND_SIZE_THAT_THROWS
  if (throwId === undefined) return throws ? "throw_required" : null
  if (!throws) return "throw_not_allowed"
  const held = throwId !== card.id && hand.some((other) => other.id === throwId)
  return held ? null : "bad_throw"
}

// Mutates the draft. Ends the wait, giving any held cards to their player.
export function releaseHeld(draft: GameState): void {
  const take = draft.take
  if (take === null) return
  draft.players.find((seat) => seat.id === take.playerId)?.hand.push(...take.held)
  noteDrawn(draft, take.playerId, take.held.length)
  draft.take = null
}

// Mutates the draft. The waiting cards go into their player's hand: the ones held for
// them, or `count` from the draw pile (fewer only when both piles run dry).
export function deliverTake(draft: GameState, rng: Rng): void {
  const take = draft.take
  if (take === null) return
  releaseHeld(draft)
  if (take.held.length === 0) drawCards(draft, take.playerId, take.count, rng)
}

// Mutates the draft. D198: cards that arrive at once come with a notice saying why.
export function drawWithNotice(
  draft: GameState,
  playerId: PlayerId,
  reason: NoticeReason,
  count: number,
  rng: Rng
): void {
  const drawn = drawCards(draft, playerId, count, rng)
  if (drawn > 0) draft.notices.push({ playerId, reason, count: drawn })
}
