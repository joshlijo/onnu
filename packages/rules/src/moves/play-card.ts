import { isColour, isWild, type Colour } from "../cards"
import { applyCardEffect } from "../card-effects"
import type { RuleErrorCode } from "../errors"
import type { Move } from "../moves"
import { playBlocker } from "../playable"
import type { Rng } from "../rng"
import type { GameState } from "../state"

type PlayMove = Extract<Move, { type: "play" }>

// Mutates the draft. Returns an error code, or null when the play went through.
export function playCard(draft: GameState, move: PlayMove, rng: Rng): RuleErrorCode | null {
  const hand = draft.players.find((player) => player.id === move.playerId)?.hand ?? []
  const index = hand.findIndex((card) => card.id === move.cardId)
  const card = hand[index]
  if (card === undefined) return "card_not_in_hand"

  let colour: Colour
  if (isWild(card)) {
    // The move comes from untrusted JSON, so the colour is checked at run time.
    if (!isColour(move.colour)) return "colour_required"
    colour = move.colour
  } else {
    if (move.colour !== undefined) return "colour_not_allowed"
    colour = card.colour
  }

  const blocker = playBlocker(draft, move.playerId, card)
  if (blocker !== null) return blocker

  hand.splice(index, 1)
  draft.discardPile.push(card)
  draft.activeColour = colour
  applyCardEffect(draft, move.playerId, card, rng)
  // D118: the window exists exactly when the mover is left on one card, so one test covers
  // a hand of none, two or more, and one changed by the effect.
  if (move.call === true) {
    if (draft.onnu?.playerId !== move.playerId) return "call_needs_one_card"
    draft.onnu.called = true
  }
  return null
}
