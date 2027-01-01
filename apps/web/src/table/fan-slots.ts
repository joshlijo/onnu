// D99: a playable card's slice of the phone fan is three times a dimmed card's (3 to 1.3).
export const PLAYABLE_SLICE_WEIGHT = 3
export const DIMMED_SLICE_WEIGHT = 1.3
// D117: a slice never grows past this many card widths per weight unit, so a small hand clusters
// instead of spreading to the corners. The cap keeps the 3 to 1.3 ratio.
export const MAX_SLICE_PER_UNIT = 0.3

// Where each card starts, in weight units from the first card's left edge, and the sum of the
// counted weights. The last card shows whole, so its own slice is not counted.
export function fanLayout(playable: readonly boolean[]): { units: number[]; total: number } {
  let total = 0
  const units = playable.map((canPlay, index) => {
    const start = total
    if (index < playable.length - 1) {
      total += canPlay ? PLAYABLE_SLICE_WEIGHT : DIMMED_SLICE_WEIGHT
    }
    return start
  })
  return { units, total }
}

// D279: what the wide screen's overlap needs: how many cards of each kind overlap the next one,
// and the share of the room one playable card gets when the hand is too big to fit.
export function wideFan(playable: readonly boolean[]): {
  share: number
  raised: number
  dimmed: number
} {
  const overlapping = playable.slice(0, -1)
  const raised = overlapping.filter(Boolean).length
  const { total } = fanLayout(playable)
  return {
    share: total === 0 ? 1 : PLAYABLE_SLICE_WEIGHT / total,
    raised,
    dimmed: overlapping.length - raised,
  }
}
