import { hasExactKeys, isNonNegativeInteger, isRecord } from "./json-shape"
import { INVALID, type Parsed } from "./parse-seat"
import type { PlayerId, Tally } from "./state"

const TALLY_KEYS: readonly string[] = ["biggestStack", "mostDrawn", "timesCaught"]

export function parseTally(input: unknown): Tally | null {
  if (!isRecord(input) || !hasExactKeys(input, TALLY_KEYS)) return null
  const { biggestStack, mostDrawn, timesCaught } = input
  if (
    !isNonNegativeInteger(biggestStack) ||
    !isNonNegativeInteger(mostDrawn) ||
    !isNonNegativeInteger(timesCaught)
  ) {
    return null
  }
  return { biggestStack, mostDrawn, timesCaught }
}

// D214: exactly one tally per seat.
export function parseTallies(
  input: unknown,
  seats: readonly PlayerId[]
): Parsed<Record<PlayerId, Tally>> {
  if (!isRecord(input) || !hasExactKeys(input, seats)) return INVALID
  const tallies: Record<PlayerId, Tally> = {}
  for (const id of seats) {
    const tally = parseTally(input[id])
    if (tally === null) return INVALID
    tallies[id] = tally
  }
  return tallies
}
