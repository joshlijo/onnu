// D99: a playable card's slice of the phone fan is three times a dimmed card's (3 to 1.3).
export const PLAYABLE_SLICE_WEIGHT = 3
export const DIMMED_SLICE_WEIGHT = 1.3

// Each card's left edge as a fraction (0 to 1) of the room left after one card's width.
// The last card shows whole, so its own slice is not counted.
export function fanSlots(playable: readonly boolean[]): number[] {
  if (playable.length === 1) return [0.5]
  const weights = playable
    .slice(0, -1)
    .map((canPlay) => (canPlay ? PLAYABLE_SLICE_WEIGHT : DIMMED_SLICE_WEIGHT))
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  let before = 0
  const slots = weights.map((weight) => {
    const slot = before / total
    before += weight
    return slot
  })
  return playable.length === 0 ? [] : [...slots, 1]
}
