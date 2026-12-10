import type { TurnMove } from "./moves"
import type { GameState, PlayerId } from "./state"

function handSize(state: GameState, playerId: PlayerId): number {
  return state.players.find((player) => player.id === playerId)?.hand.length ?? 0
}

// The unique smallest hand, or null when two or more share it.
function fewestCards(state: GameState): PlayerId | null {
  const smallest = Math.min(...state.players.map((player) => player.hand.length))
  const leaders = state.players.filter((player) => player.hand.length === smallest)
  return leaders.length === 1 ? (leaders[0]?.id ?? null) : null
}

function finishDeadGame(draft: GameState): void {
  draft.status = "finished"
  draft.endReason = "dead"
  draft.winner = fewestCards(draft)
  draft.onnu = null
  draft.drawnCardId = null
  draft.silenced = null
  draft.notices = []
}

// D40: called after a turn move succeeds. A draw or take-stack that leaves the mover's hand
// the same size found both piles empty; once every seat in a row has done so, the game is dead.
export function countEmptyDraws(before: GameState, draft: GameState, move: TurnMove): void {
  if (draft.status === "finished") return
  const drewNothing =
    (move.type === "draw" || move.type === "take-stack") &&
    handSize(draft, move.playerId) === handSize(before, move.playerId)
  draft.emptyDraws = drewNothing ? draft.emptyDraws + 1 : 0
  if (draft.emptyDraws >= draft.players.length) finishDeadGame(draft)
}
