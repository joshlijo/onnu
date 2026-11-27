import type { CardId, Colour } from "../src/cards"
import { applyMove } from "../src/apply-move"
import type { MoveResult } from "../src/errors"
import type { Move } from "../src/moves"
import type { GameState, PlayerId } from "../src/state"
import { seededRng } from "./seeded-rng"

export function apply(state: GameState, move: Move): MoveResult {
  return applyMove(state, move, seededRng(1))
}

export function play(
  state: GameState,
  playerId: PlayerId,
  cardId: CardId,
  colour?: Colour
): MoveResult {
  const move: Move =
    colour === undefined
      ? { type: "play", playerId, cardId }
      : { type: "play", playerId, cardId, colour }
  return apply(state, move)
}

export function ok(result: MoveResult): GameState {
  if (!result.ok) throw new Error(`expected ok, got ${result.error}`)
  return result.state
}

export function handOf(state: GameState, playerId: PlayerId): CardId[] {
  return (state.players.find((player) => player.id === playerId)?.hand ?? []).map((card) => card.id)
}

export function topId(state: GameState): CardId | undefined {
  return state.discardPile.at(-1)?.id
}
