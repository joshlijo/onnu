import type { RuleErrorCode } from "../errors"
import type { GameState, PlayerId } from "../state"
import { endTurn, seatAfter } from "../turn-order"

// Only after drawing a playable card that you choose to keep (D1).
export function passTurn(draft: GameState, playerId: PlayerId): RuleErrorCode | null {
  if (draft.stack !== null) return "must_answer_stack"
  if (draft.drawnCardId === null) return "nothing_to_pass"
  endTurn(draft, seatAfter(draft, playerId, 1))
  return null
}
