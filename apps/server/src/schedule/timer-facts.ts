import { hasExactKeys, isRecord, type PlayerId } from "@onnu/rules"
import type { PingKind } from "@onnu/protocol"

export const HOUR_MS = 3_600_000
// D67: the reminder, 4 hours into a turn; the warning, 12 hours before expiry.
export const REMINDER_AFTER_MS = 4 * HOUR_MS
export const ENDING_BEFORE_MS = 12 * HOUR_MS
// D66: 72 hours after the last move (or the deal).
export const EXPIRE_AFTER_MS = 72 * HOUR_MS
// A15: a player can fall silent without any event, so while a ping is owed the Room looks
// again this often. Longer than LIVE_WITHIN_MS, so one look is enough.
export const OWED_RECHECK_MS = 5 * 60 * 1000

// D68: a ping held through quiet hours. withEnding: an ending was held for this player too.
export type HeldPing = {
  kind: PingKind
  actorName: string | null
  // D195: whose move it was, so the Directory can use a pet name.
  actorId: PlayerId | null
  withEnding: boolean
}

// D65: the few facts a Room keeps per open game. Every due time is derived from them.
export type TimerFacts = {
  lastMoveAt: number
  turnPlayer: PlayerId
  turnStartedAt: number
  reminder: "waiting" | "owed" | "done" // this turn's reminder
  endingDue: boolean // lastMoveAt + 60 h has passed
  endingSentTo: PlayerId[] // sent, or held for 08:00
  held: Record<PlayerId, HeldPing> // quiet hours, one per player (D68)
}

export type Ping = {
  playerId: PlayerId
  kind: PingKind
  actorName: string | null
  actorId: PlayerId | null
  expiresAt: number | null
}

export type Step = { facts: TimerFacts; pings: Ping[]; expire: boolean }

// What the Room sees at the moment: the game's seats, who is here (D63) and the time.
export type Seen = { seats: PlayerId[]; here: Set<PlayerId>; now: number }

const FACT_KEYS = [
  "lastMoveAt",
  "turnPlayer",
  "turnStartedAt",
  "reminder",
  "endingDue",
  "endingSentTo",
  "held",
]
const HELD_KEYS = ["kind", "actorName", "actorId", "withEnding"]
// A ping held before D195 has no actorId; losing it would lose the whole game's timers.
const OLD_HELD_KEYS = ["kind", "actorName", "withEnding"]
const KINDS: readonly unknown[] = ["turn", "reminder", "ending"]
const REMINDER_STATES: readonly unknown[] = ["waiting", "owed", "done"]

function isKind(value: unknown): value is PingKind {
  return KINDS.includes(value)
}

function isReminderState(value: unknown): value is TimerFacts["reminder"] {
  return REMINDER_STATES.includes(value)
}

function parseHeldPing(input: unknown): HeldPing | null {
  if (!isRecord(input)) return null
  if (!hasExactKeys(input, HELD_KEYS) && !hasExactKeys(input, OLD_HELD_KEYS)) return null
  const { kind, actorName, withEnding } = input
  const actorId = input.actorId ?? null
  if (!isKind(kind) || typeof withEnding !== "boolean") return null
  if (actorName !== null && typeof actorName !== "string") return null
  if (actorId !== null && typeof actorId !== "string") return null
  return { kind, actorName, actorId, withEnding }
}

function parseHeld(input: unknown): Record<PlayerId, HeldPing> | null {
  if (!isRecord(input)) return null
  const held: Record<PlayerId, HeldPing> = {}
  for (const [playerId, value] of Object.entries(input)) {
    const ping = parseHeldPing(value)
    if (ping === null) return null
    held[playerId] = ping
  }
  return held
}

function parseIds(input: unknown): PlayerId[] | null {
  if (!Array.isArray(input)) return null
  const ids = input.filter((id): id is string => typeof id === "string")
  return ids.length === input.length ? ids : null
}

// D42: a stored row is parsed, never cast. Null for anything that is not exactly the facts.
export function parseTimerFacts(text: string): TimerFacts | null {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  if (!isRecord(value) || !hasExactKeys(value, FACT_KEYS)) return null
  const { lastMoveAt, turnPlayer, turnStartedAt, reminder, endingDue } = value
  const endingSentTo = parseIds(value.endingSentTo)
  const held = parseHeld(value.held)
  if (typeof lastMoveAt !== "number" || typeof turnStartedAt !== "number") return null
  if (typeof turnPlayer !== "string" || typeof endingDue !== "boolean") return null
  if (!isReminderState(reminder) || endingSentTo === null || held === null) return null
  return { lastMoveAt, turnPlayer, turnStartedAt, reminder, endingDue, endingSentTo, held }
}

export function serialiseTimerFacts(facts: TimerFacts): string {
  return JSON.stringify(facts)
}
