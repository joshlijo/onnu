import type { PlayerId } from "@onnu/rules"

export const DEAL_GAP_MS = 95
// The dealing itself never runs past about four seconds, however many cards go out.
export const DEAL_MAX_MS = 4000
// After the last card lands: the viewer's cards turn over, the top card turns up, the chappal hops.
export const DEAL_FINISH_MS = 1600
// One dealt card's flight from the deck to its seat.
export const CARD_FLIGHT_MS = 350

type Seat = { id: PlayerId; cardCount: number }

// D102: round the table from `first`, one card per seat per round, in play order. A seat that
// already has all its cards is skipped, so a later first look deals today's counts.
export function dealOrder(
  players: readonly Seat[],
  first: PlayerId,
  direction: 1 | -1
): PlayerId[] {
  const seats = players.length
  const found = players.findIndex((player) => player.id === first)
  const start = Math.max(found, 0)
  const remaining = players.map((player) => player.cardCount)
  const order: PlayerId[] = []
  while (remaining.some((left) => left > 0)) {
    for (let step = 0; step < seats; step += 1) {
      const index = (((start + direction * step) % seats) + seats) % seats
      const seat = players[index]
      if (seat !== undefined && (remaining[index] ?? 0) > 0) {
        order.push(seat.id)
        remaining[index] = (remaining[index] ?? 0) - 1
      }
    }
  }
  return order
}

export function dealGapMs(totalCards: number): number {
  return Math.min(DEAL_GAP_MS, DEAL_MAX_MS / totalCards)
}

export function dealDurationMs(totalCards: number): number {
  return totalCards * dealGapMs(totalCards) + DEAL_FINISH_MS
}

// When the last card has landed: the viewer's cards turn over and the real hand shows.
export function dealLandedMs(totalCards: number): number {
  return totalCards * dealGapMs(totalCards) + CARD_FLIGHT_MS
}
