import type { GameState, PlayerId } from "./state"

// The seat `steps` places after `playerId`, following the direction of play.
export function seatAfter(state: GameState, playerId: PlayerId, steps: number): PlayerId {
  const seats = state.players.length
  const index = state.players.findIndex((player) => player.id === playerId)
  const next = (((index + state.direction * steps) % seats) + seats) % seats
  return state.players[next]?.id ?? playerId
}

// Mutates the draft. A silence lasts for the silenced player's one turn (D9).
export function endTurn(draft: GameState, next: PlayerId): void {
  if (draft.silenced === draft.turn) draft.silenced = null
  draft.turn = next
  draft.drawnCardId = null
}
