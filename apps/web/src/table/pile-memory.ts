// D100: up to three earlier cards peek out under the top one.
export const MAX_UNDER_CARDS = 3
const MAX_UNDER_DEGREES = 12
const ANGLE_STEPS = 2 * MAX_UNDER_DEGREES + 1
const HASH_MULTIPLIER = 31
const HASH_MODULUS = 100003

// D285: a small tilt for an older card. It comes from the play that brought the card, not from
// its place in the pile, so it stays the same while newer cards land on top.
export function underAngle(playKey: number, cardId: string): number {
  let hash = playKey + 1
  for (const char of cardId) hash = (hash * HASH_MULTIPLIER + char.charCodeAt(0)) % HASH_MODULUS
  return (hash % ANGLE_STEPS) - MAX_UNDER_DEGREES
}
