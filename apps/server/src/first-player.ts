import type { PlayerId, Rng } from "@onnu/rules"

export type LastResult = { cardsLeft: Record<PlayerId, number> }

function pickOne(ids: readonly PlayerId[], rng: Rng): PlayerId | null {
  return ids[Math.floor(rng() * ids.length)] ?? null
}

// D38: the first game picks a seat by the rng. A rematch starts with whoever held the most
// cards when the last game ended, ties broken by the rng among the tied. Null for no seats.
export function firstPlayerFor(
  seatIds: readonly PlayerId[],
  lastResult: LastResult | null,
  rng: Rng
): PlayerId | null {
  const counted = seatIds.flatMap((id) => {
    const cards = lastResult?.cardsLeft[id]
    return cards === undefined ? [] : [{ id, cards }]
  })
  if (counted.length === 0) return pickOne(seatIds, rng)
  const most = Math.max(...counted.map((seat) => seat.cards))
  return pickOne(
    counted.filter((seat) => seat.cards === most).map((seat) => seat.id),
    rng
  )
}
