import type { RuleErrorCode } from "../errors"
import { deliverTake } from "../forced-take"
import type { Rng } from "../rng"
import type { GameState, PlayerId } from "../state"
import { endTurn, seatAfter } from "../turn-order"

// D197: the tap that takes the waiting cards. A smack or a Kovam leaves the taker their
// turn; a Konjo or Neraiya passes it on.
export function takeCards(draft: GameState, playerId: PlayerId, rng: Rng): RuleErrorCode | null {
  const take = draft.take
  if (take === null) return "nothing_to_take"
  deliverTake(draft, rng)
  if (!take.keepsTurn) endTurn(draft, seatAfter(draft, playerId, 1))
  return null
}
