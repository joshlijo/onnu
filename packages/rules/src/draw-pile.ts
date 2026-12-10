import { shuffle, type Rng } from "./rng"
import type { GameState, PlayerId } from "./state"
import { noteDrawn } from "./tally"

// D10: when the draw pile is empty, every discard but the top card is shuffled into a new pile.
function refillDrawPile(draft: GameState, rng: Rng): void {
  const top = draft.discardPile.pop()
  draft.drawPile = shuffle(draft.discardPile, rng)
  draft.discardPile = top === undefined ? [] : [top]
}

// Mutates the draft (callers pass a clone). Returns how many cards were drawn, which is
// fewer than `count` only when both piles run dry.
export function drawCards(draft: GameState, playerId: PlayerId, count: number, rng: Rng): number {
  const player = draft.players.find((seat) => seat.id === playerId)
  if (player === undefined) return 0
  let drawn = 0
  while (drawn < count) {
    if (draft.drawPile.length === 0) refillDrawPile(draft, rng)
    const card = draft.drawPile.pop()
    if (card === undefined) break
    player.hand.push(card)
    drawn += 1
  }
  noteDrawn(draft, playerId, drawn)
  return drawn
}
