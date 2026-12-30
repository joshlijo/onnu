import { isWild, type Card, type CardId, type Colour } from "./cards"
import type { RuleErrorCode } from "./errors"
import type { GameState, PlayerId } from "./state"

// D152 reuses this: whether a coloured `card` matches `top` under `activeColour`.
export function matchesFace(top: Card, activeColour: Colour, card: Card): boolean {
  if (isWild(card)) return false
  if (card.colour === activeColour) return true
  if (card.kind === "number") return top.kind === "number" && top.value === card.value
  return top.kind === card.kind
}

function matchesTop(state: GameState, card: Card): boolean {
  const top = state.discardPile.at(-1)
  return top !== undefined && matchesFace(top, state.activeColour, card)
}

// D5, D8: facing a stack, only a card that answers it. Colour does not matter here.
function stackAnswers(state: GameState): readonly Card["kind"][] {
  if (state.stack?.bounced === true) return ["addi-venuma"]
  const top = state.discardPile.at(-1)
  return top?.kind === "konjo" ? ["konjo", "neraiya", "addi-venuma"] : ["neraiya", "addi-venuma"]
}

// A40, D256: with no stack facing you, Unmaiya? is a plain wild as your only card or when you
// hold two or more, so copies never strand you.
function isUnmaiyaPlainWild(state: GameState, playerId: PlayerId): boolean {
  if (state.stack !== null) return false
  const hand = state.players.find((player) => player.id === playerId)?.hand ?? []
  return hand.length === 1 || hand.filter((card) => card.kind === "unmaiya").length > 1
}

// The single source of truth for whether `card` can be played now.
export function playBlocker(
  state: GameState,
  playerId: PlayerId,
  card: Card
): RuleErrorCode | null {
  // D197: nothing is played while cards wait to be taken.
  if (state.take !== null) return "must_take"
  if (state.drawnCardId !== null && card.id !== state.drawnCardId) return "only_drawn_card"
  if (card.kind === "unmaiya") {
    // D263: the answer to a Neraiya on any stack, which the stored flag marks (D152).
    if (state.neraiyaBluff !== null) return null
    if (!isUnmaiyaPlainWild(state, playerId)) return "unmaiya_not_now"
  }
  if (state.stack !== null && state.turn === playerId) {
    return stackAnswers(state).includes(card.kind) ? null : "card_not_playable"
  }
  if (state.silenced === playerId && card.kind !== "number") return "silenced"
  if (isWild(card)) return null
  return matchesTop(state, card) ? null : "card_not_playable"
}

function canPlayCard(state: GameState, playerId: PlayerId, card: Card): boolean {
  return playBlocker(state, playerId, card) === null
}

export function playableCardIds(state: GameState, playerId: PlayerId): CardId[] {
  if (state.status === "finished" || state.turn !== playerId) return []
  const hand = state.players.find((player) => player.id === playerId)?.hand ?? []
  return hand.filter((card) => canPlayCard(state, playerId, card)).map((card) => card.id)
}
