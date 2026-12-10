import { drawCards } from "../draw-pile"
import type { RuleErrorCode } from "../errors"
import type { Rng } from "../rng"
import type { GameState, PlayerId } from "../state"
import { noteStackDealt } from "../tally"
import { endTurn, seatAfter } from "../turn-order"

// D5, D8, A3: the taker draws the whole stack and loses the turn to the next seat.
export function takeStack(draft: GameState, playerId: PlayerId, rng: Rng): RuleErrorCode | null {
  if (draft.stack === null) return "no_stack"
  drawCards(draft, playerId, draft.stack.count, rng)
  noteStackDealt(draft, draft.stack.from, draft.stack.count)
  draft.stack = null
  draft.neraiyaBluff = null
  endTurn(draft, seatAfter(draft, playerId, 1))
  return null
}
