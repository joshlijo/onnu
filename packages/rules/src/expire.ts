import { cloneState } from "./clone-state"
import type { GameState } from "./state"

// D66: a game with no move for 72 hours ends with no winner. The server decides when; the
// rules only say what an expired game looks like. Hands and piles stay as they were.
export function expireGame(state: GameState): GameState {
  if (state.status === "finished") return state
  const draft = cloneState(state)
  draft.status = "finished"
  draft.winner = null
  draft.endReason = "expired"
  draft.onnu = null
  draft.drawnCardId = null
  draft.silenced = null
  return draft
}
