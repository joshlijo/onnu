import type { Card } from "@onnu/rules"

// D100: the cards in `current` that `previous` did not hold: what my last draw brought. Their
// faces are my own, so a flying back may turn over into them. A first look has nothing new.
export function newCards(previous: readonly Card[] | null, current: readonly Card[]): Card[] {
  if (previous === null) return []
  const known = new Set(previous.map((card) => card.id))
  return current.filter((card) => !known.has(card.id))
}
