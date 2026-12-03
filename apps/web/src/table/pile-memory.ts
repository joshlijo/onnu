import type { Card } from "@onnu/rules"

// D100: up to three earlier cards peek out under the top one.
export const MAX_UNDER_CARDS = 3
const MAX_UNDER_DEGREES = 12
const ANGLE_STEPS = 2 * MAX_UNDER_DEGREES + 1
const HASH_MULTIPLIER = 31

// The tops this screen was already sent, newest last. The server never sends a card below the
// top (D29), so a fresh screen has none to show.
export function rememberTop(
  history: readonly Card[],
  previousTop: Card | null,
  nextTop: Card
): Card[] {
  if (previousTop === null || previousTop.id === nextTop.id) return [...history]
  return [...history, previousTop].slice(-MAX_UNDER_CARDS)
}

// A small, stable tilt for an under-card, so it does not jump when the table redraws.
export function underAngle(index: number, cardId: string): number {
  let hash = index + 1
  for (const char of cardId) hash = (hash * HASH_MULTIPLIER + char.charCodeAt(0)) % 100003
  return (hash % ANGLE_STEPS) - MAX_UNDER_DEGREES
}
