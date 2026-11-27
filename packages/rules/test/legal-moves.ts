import { isWild } from "../src/cards"
import { COLOURS } from "../src/constants"
import type { Move } from "../src/moves"
import { playableCardIds } from "../src/playable"
import type { GameState } from "../src/state"

// Every move the rules should accept right now. Test-only: drives the simulation.
export function listLegalMoves(state: GameState): Move[] {
  if (state.status === "finished") return []
  const playerId = state.turn
  const hand = state.players.find((player) => player.id === playerId)?.hand ?? []
  const moves: Move[] = []

  for (const cardId of playableCardIds(state, playerId)) {
    const card = hand.find((candidate) => candidate.id === cardId)
    if (card !== undefined && isWild(card)) {
      for (const colour of COLOURS) moves.push({ type: "play", playerId, cardId, colour })
    } else {
      moves.push({ type: "play", playerId, cardId })
    }
  }
  if (state.stack !== null) moves.push({ type: "take-stack", playerId })
  else if (state.drawnCardId === null) moves.push({ type: "draw", playerId })
  else moves.push({ type: "pass", playerId })

  // A called Onnu! is safe (D7), so neither a second call nor a catch is legal then.
  if (state.onnu !== null && !state.onnu.called) {
    const onnuPlayer = state.onnu.playerId
    moves.push({ type: "call-onnu", playerId: onnuPlayer })
    for (const player of state.players) {
      if (player.id !== onnuPlayer) moves.push({ type: "catch", playerId: player.id })
    }
  }
  return moves
}
