import { cloneState } from "./clone-state"
import type { MoveResult, RuleErrorCode } from "./errors"
import { countEmptyDraws } from "./dead-game"
import { hasMoveShape, type Move, type TurnMove } from "./moves"
import { drawCard } from "./moves/draw-card"
import { callOnnu, catchOnnu } from "./moves/onnu-calls"
import { passTurn } from "./moves/pass-turn"
import { playCard } from "./moves/play-card"
import { takeStack } from "./moves/take-stack"
import type { Rng } from "./rng"
import type { GameState } from "./state"

function runTurnMove(draft: GameState, move: TurnMove, rng: Rng): RuleErrorCode | null {
  // D7: any turn move closes an open Onnu window; a play may open a new one.
  draft.onnu = null
  switch (move.type) {
    case "play":
      return playCard(draft, move, rng)
    case "draw":
      return drawCard(draft, move.playerId, rng)
    case "pass":
      return passTurn(draft, move.playerId)
    case "take-stack":
      return takeStack(draft, move.playerId, rng)
  }
}

function runMove(state: GameState, move: Move, rng: Rng): MoveResult {
  const draft = cloneState(state)
  let error: RuleErrorCode | null
  if (move.type === "call-onnu") error = callOnnu(draft, move.playerId)
  else if (move.type === "catch") error = catchOnnu(draft, move.playerId, rng)
  else if (state.turn !== move.playerId) error = "not_your_turn"
  else {
    error = runTurnMove(draft, move, rng)
    if (error === null) countEmptyDraws(state, draft, move)
  }
  return error === null ? { ok: true, state: draft } : { ok: false, error }
}

// Never throws for an illegal move and never mutates `state`: it works on a copy.
export function applyMove(state: GameState, move: Move, rng: Rng): MoveResult {
  // The type says Move, but the server hands over parsed JSON (D29).
  if (!hasMoveShape(move)) return { ok: false, error: "invalid_move" }
  if (state.status === "finished") return { ok: false, error: "game_over" }
  if (!state.players.some((player) => player.id === move.playerId)) {
    return { ok: false, error: "unknown_player" }
  }
  // Onnu! calls and Deiiii! catches ignore whose turn it is.
  return runMove(state, move, rng)
}
