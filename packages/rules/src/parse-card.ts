import type { Card, CardId, RoomRules } from "./cards"
import { buildDeck } from "./deck"
import { isRecord } from "./json-shape"

// Tracks every card seen across hands and piles, so a card held twice is refused.
export type CardChecker = { deck: readonly Card[]; seen: Set<CardId> }

export function cardChecker(rules: RoomRules): CardChecker {
  return { deck: buildDeck(rules), seen: new Set() }
}

// The stored card must have exactly the keys and values of the deck card with its id.
function sameFace(input: Record<string, unknown>, card: Card): boolean {
  const fields = Object.entries(card)
  return (
    Object.keys(input).length === fields.length &&
    fields.every(([key, value]) => input[key] === value)
  )
}

function parseCard(input: unknown, checker: CardChecker): Card | null {
  if (!isRecord(input) || typeof input.id !== "string") return null
  const id = input.id
  const card = checker.deck.find((candidate) => candidate.id === id)
  if (card === undefined || checker.seen.has(id) || !sameFace(input, card)) return null
  checker.seen.add(id)
  return { ...card }
}

// A list of deck cards, each new to the checker, or null.
export function parseCards(input: unknown, checker: CardChecker): Card[] | null {
  if (!Array.isArray(input)) return null
  const cards: Card[] = []
  for (const item of input) {
    const card = parseCard(item, checker)
    if (card === null) return null
    cards.push(card)
  }
  return cards
}
