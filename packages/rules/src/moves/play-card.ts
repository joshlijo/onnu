import { isColour, isWild, type Card, type Colour } from "../cards"
import { neraiyaHeldLegalCard, type PileBeforeNeraiya } from "../fresh-neraiya"
import { applyCardEffect } from "../card-effects"
import type { RuleErrorCode } from "../errors"
import { throwError } from "../forced-take"
import type { Move } from "../moves"
import { playBlocker } from "../playable"
import type { Rng } from "../rng"
import type { GameState, PlayerId } from "../state"
import { swapError } from "../swap"

type PlayMove = Extract<Move, { type: "play" }>

function pileBefore(draft: GameState): PileBeforeNeraiya | null {
  const top = draft.discardPile.at(-1)
  return top === undefined ? null : { top: { ...top }, activeColour: draft.activeColour }
}

// D263: whether this Neraiya left a stack, of any size, for the next seat to answer.
function leftNeraiyaStack(draft: GameState, card: Card): boolean {
  return card.kind === "neraiya" && draft.stack !== null
}

// D208: a wild that goes out needs no colour. Not Unmaiya? answering a Neraiya: whether it
// wins is secret until it is played (D155).
function winsWithoutColour(draft: GameState, card: Card, handSize: number): boolean {
  return handSize === 1 && !(card.kind === "unmaiya" && draft.stack !== null)
}

// Mutates the draft. Returns an error code, or null when the play went through.
export function playCard(draft: GameState, move: PlayMove, rng: Rng): RuleErrorCode | null {
  const hand = draft.players.find((player) => player.id === move.playerId)?.hand ?? []
  const index = hand.findIndex((card) => card.id === move.cardId)
  const card = hand[index]
  if (card === undefined) return "card_not_in_hand"

  let colour: Colour
  if (isWild(card)) {
    const unasked = move.colour === undefined && winsWithoutColour(draft, card, hand.length)
    const chosen = unasked ? draft.activeColour : move.colour
    // The move comes from untrusted JSON, so the colour is checked at run time.
    if (!isColour(chosen)) return "colour_required"
    colour = chosen
  } else {
    if (move.colour !== undefined) return "colour_not_allowed"
    colour = card.colour
  }

  const blocker = playBlocker(draft, move.playerId, card)
  if (blocker !== null) return blocker
  const badThrow = throwError(card, hand, move.throwId)
  if (badThrow !== null) return badThrow
  const badSwap = swapError(draft, move.playerId, card, hand, move.swapWith)
  if (badSwap !== null) return badSwap

  const before = pileBefore(draft)
  const handBefore = hand.length
  hand.splice(index, 1)
  draft.discardPile.push(card)
  draft.activeColour = colour
  applyCardEffect(draft, move.playerId, card, rng, {
    throwId: move.throwId,
    swapWith: move.swapWith,
  })
  // D152: the answer is worked out once, here, and any later play or take clears it.
  draft.neraiyaBluff =
    before !== null && leftNeraiyaStack(draft, card) ? neraiyaHeldLegalCard(before, hand) : null
  if (move.call === true) return markCall(draft, move.playerId, card, handBefore)
  return null
}

// A play that can leave a hand of this size on one card may carry a call (D118).
const CALL_PLAY_HAND_SIZE = 2

// D118: the window exists exactly when the mover is left on one card, so one test covers
// a hand of none, two or more, and one changed by the effect.
// D155, A38: Unmaiya?'s outcome is secret, so a call on it is judged by the public hand size
// alone and silently falls away when the outcome leaves more than one card. Refusing only
// on an honest Neraiya would tell the caller the answer before it is shown.
function markCall(
  draft: GameState,
  playerId: PlayerId,
  card: Card,
  handBefore: number
): RuleErrorCode | null {
  const window = draft.onnu?.playerId === playerId ? draft.onnu : null
  if (card.kind === "unmaiya" ? handBefore !== CALL_PLAY_HAND_SIZE : window === null) {
    return "call_needs_one_card"
  }
  if (window !== null) window.called = true
  return null
}
