import type { RuleErrorCode } from "../errors"
import { drawWithNotice } from "../forced-take"
import type { Rng } from "../rng"
import type { GameState, PlayerId } from "../state"
import { noteCaught } from "../tally"

// D7: the one-card player calls Onnu! to be safe. The window stays open until the next move.
export function callOnnu(draft: GameState, playerId: PlayerId): RuleErrorCode | null {
  if (draft.onnu === null) return "no_onnu_window"
  if (draft.onnu.playerId !== playerId) return "not_onnu_player"
  if (draft.onnu.called) return "onnu_already_called"
  draft.onnu.called = true
  return null
}

// D7: anyone else who taps Deiiii! first makes the one-card player draw the room penalty.
export function catchOnnu(draft: GameState, catcherId: PlayerId, rng: Rng): RuleErrorCode | null {
  if (draft.onnu === null) return "no_onnu_window"
  if (draft.onnu.playerId === catcherId) return "cannot_catch_self"
  if (draft.onnu.called) return "onnu_already_called"
  noteCaught(draft, draft.onnu.playerId)
  drawWithNotice(draft, draft.onnu.playerId, "caught", draft.rules.catchPenalty, rng)
  draft.onnu = null
  return null
}
