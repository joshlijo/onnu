import { cloneState } from "./clone-state"
import { releaseHeld } from "./forced-take"
import type { EndReason, GameState } from "./state"

// The two ways a game ends with no winner: nobody moved for 72 hours (D66), or the host
// ended it (D87). D88: one function for both, so expiry's tests guard End game too.
export type NoWinnerReason = Extract<EndReason, "expired" | "ended">

// The server decides when; the rules only say what such a game looks like. Hands and piles
// stay as they were, except that a thrown card goes to the player it was thrown at.
export function endWithoutWinner(state: GameState, reason: NoWinnerReason): GameState {
  if (state.status === "finished") return state
  const draft = cloneState(state)
  draft.status = "finished"
  draft.winner = null
  draft.endReason = reason
  draft.onnu = null
  draft.drawnCardId = null
  draft.silenced = null
  releaseHeld(draft)
  draft.notices = []
  return draft
}
