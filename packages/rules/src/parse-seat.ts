import type { PlayerId } from "./state"

// Marks a field that failed its check; null is a valid value for many fields.
export const INVALID = Symbol("invalid")
export type Parsed<T> = T | typeof INVALID

export function seated(value: unknown, seats: readonly PlayerId[]): Parsed<PlayerId> {
  return typeof value === "string" && seats.includes(value) ? value : INVALID
}

export function seatedOrNull(value: unknown, seats: readonly PlayerId[]): Parsed<PlayerId | null> {
  return value === null ? null : seated(value, seats)
}
