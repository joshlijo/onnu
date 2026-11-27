import { drawCards } from "../draw-pile"
import type { RuleErrorCode } from "../errors"
import { playBlocker } from "../playable"
import type { Rng } from "../rng"
import type { GameState, PlayerId } from "../state"
import { endTurn, seatAfter } from "../turn-order"

// D1, A3: you may draw even with a playable card. A playable drawn card keeps the turn.
export function drawCard(draft: GameState, playerId: PlayerId, rng: Rng): RuleErrorCode | null {
  if (draft.stack !== null) return "must_answer_stack"
  if (draft.drawnCardId !== null) return "already_drew"

  const hand = draft.players.find((player) => player.id === playerId)?.hand ?? []
  const drawn = drawCards(draft, playerId, 1, rng) === 1 ? hand.at(-1) : undefined
  if (drawn !== undefined && playBlocker(draft, playerId, drawn) === null) {
    draft.drawnCardId = drawn.id
    return null
  }
  endTurn(draft, seatAfter(draft, playerId, 1))
  return null
}
