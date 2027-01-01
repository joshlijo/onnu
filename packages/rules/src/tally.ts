import type { GameState, PlayerId, Tally } from "./state"

const NOTHING: Tally = { biggestStack: 0, mostDrawn: 0, timesCaught: 0 }

export function emptyTallies(ids: readonly PlayerId[]): Record<PlayerId, Tally> {
  return Object.fromEntries(ids.map((id) => [id, { ...NOTHING }]))
}

// Mutates the draft. D214: the most cards any one move put in this player's hand.
// A traded hand is not a draw, so a swap never comes here.
export function noteDrawn(draft: GameState, playerId: PlayerId, count: number): void {
  const tally = draft.tallies[playerId]
  if (tally !== undefined) tally.mostDrawn = Math.max(tally.mostDrawn, count)
}

// Mutates the draft. D214: a Konjo or Neraiya pile counts for whoever put the last card on it.
export function noteStackDealt(draft: GameState, from: PlayerId, size: number): void {
  const tally = draft.tallies[from]
  if (tally !== undefined) tally.biggestStack = Math.max(tally.biggestStack, size)
}

// Mutates the draft. D214: Deiiii! against this player.
export function noteCaught(draft: GameState, playerId: PlayerId): void {
  const tally = draft.tallies[playerId]
  if (tally !== undefined) tally.timesCaught += 1
}
