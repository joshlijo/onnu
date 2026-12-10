import type { PlayerId } from "@onnu/rules"
import { isQuiet, quietEndsAt } from "./quiet-hours"
import {
  ENDING_BEFORE_MS,
  EXPIRE_AFTER_MS,
  OWED_RECHECK_MS,
  REMINDER_AFTER_MS,
  type Ping,
  type Seen,
  type Step,
  type TimerFacts,
} from "./timer-facts"

// D65-D68: pure. Every time comes from Seen.now; the Room stores the facts, sends the pings
// and sets its one alarm to nextDue.

type Draft = { facts: TimerFacts; pings: Ping[] }

// Who made the move a turn ping tells about.
export type Mover = { id: PlayerId; name: string }

function draftOf(facts: TimerFacts): Draft {
  return {
    facts: { ...facts, endingSentTo: [...facts.endingSentTo], held: { ...facts.held } },
    pings: [],
  }
}

const expiresAtOf = (facts: TimerFacts) => facts.lastMoveAt + EXPIRE_AFTER_MS
const reminderAt = (facts: TimerFacts) => facts.turnStartedAt + REMINDER_AFTER_MS
const endingAt = (facts: TimerFacts) => expiresAtOf(facts) - ENDING_BEFORE_MS

function ping(
  playerId: PlayerId,
  kind: Ping["kind"],
  expiresAt: number | null,
  mover: Mover | null = null
): Ping {
  return {
    playerId,
    kind,
    actorName: mover?.name ?? null,
    actorId: mover?.id ?? null,
    expiresAt,
  }
}

// D68: outside quiet hours a ping goes now. Inside, it replaces that player's held ping,
// and an ending held before rides along on the one that replaces it. An event that fell due
// inside quiet hours is held even when a late alarm runs it after 08:00, so the release
// that follows sends one ping, not two.
function deliver(draft: Draft, seen: Seen, next: Ping, dueAt = seen.now): void {
  if (!isQuiet(seen.now) && !isQuiet(dueAt)) {
    draft.pings.push(next)
    return
  }
  const earlier = draft.facts.held[next.playerId]
  draft.facts.held[next.playerId] = {
    kind: next.kind,
    actorName: next.actorName,
    actorId: next.actorId,
    withEnding: next.kind === "ending" || earlier?.withEnding === true,
  }
}

function remind(draft: Draft, seen: Seen, dueAt = seen.now): void {
  const { facts } = draft
  if (seen.here.has(facts.turnPlayer)) {
    facts.reminder = "owed"
    return
  }
  deliver(draft, seen, ping(facts.turnPlayer, "reminder", null), dueAt)
  facts.reminder = "done"
}

// D67: once per game, to every away seat; a seat that is here is owed it.
function sendEndings(draft: Draft, seen: Seen, dueAt = seen.now): void {
  const { facts } = draft
  for (const seat of seen.seats) {
    if (seen.here.has(seat) || facts.endingSentTo.includes(seat)) continue
    deliver(draft, seen, ping(seat, "ending", expiresAtOf(facts)), dueAt)
    facts.endingSentTo.push(seat)
  }
}

// D67: what fell due while a player was here goes once they are away, if it still applies.
function sendOwed(draft: Draft, seen: Seen): void {
  if (draft.facts.reminder === "owed" && !seen.here.has(draft.facts.turnPlayer)) remind(draft, seen)
  if (draft.facts.endingDue) sendEndings(draft, seen)
}

// D68: at the first alarm after quiet hours. A held turn or reminder that no longer applies
// is dropped; its ending part still goes to an away player, or is owed again.
function release(draft: Draft, seen: Seen): void {
  const { facts } = draft
  const held = facts.held
  facts.held = {}
  for (const seat of seen.seats) {
    const waiting = held[seat]
    if (waiting === undefined) continue
    const away = !seen.here.has(seat)
    const ending = waiting.withEnding && facts.endingDue ? expiresAtOf(facts) : null
    if (waiting.kind !== "ending" && seat === facts.turnPlayer && away) {
      const { kind, actorName, actorId } = waiting
      draft.pings.push({ playerId: seat, kind, actorName, actorId, expiresAt: ending })
    } else if (ending !== null && away) {
      draft.pings.push(ping(seat, "ending", ending))
    } else if (ending !== null) {
      facts.endingSentTo = facts.endingSentTo.filter((id) => id !== seat)
    }
  }
}

function step(draft: Draft): Step {
  return { facts: draft.facts, pings: draft.pings, expire: false }
}

export function afterDeal(turnPlayer: PlayerId, seen: Seen): Step {
  const draft = draftOf({
    lastMoveAt: seen.now,
    turnPlayer,
    turnStartedAt: seen.now,
    reminder: "waiting",
    endingDue: false,
    endingSentTo: [],
    held: {},
  })
  if (!seen.here.has(turnPlayer)) deliver(draft, seen, ping(turnPlayer, "turn", null))
  return step(draft)
}

// D67: a turn ping only when the turn passes to someone else who is away. A move resets the
// expiry and its warning; a player who keeps the turn keeps their reminder clock.
export function afterMove(facts: TimerFacts, turnPlayer: PlayerId, mover: Mover, seen: Seen): Step {
  const draft = draftOf(facts)
  draft.facts.lastMoveAt = seen.now
  draft.facts.endingDue = false
  draft.facts.endingSentTo = []
  if (turnPlayer !== facts.turnPlayer) {
    draft.facts.turnPlayer = turnPlayer
    draft.facts.turnStartedAt = seen.now
    draft.facts.reminder = "waiting"
    if (!seen.here.has(turnPlayer)) deliver(draft, seen, ping(turnPlayer, "turn", null, mover))
  }
  return step(draft)
}

export function afterPresence(facts: TimerFacts, seen: Seen): Step {
  const draft = draftOf(facts)
  sendOwed(draft, seen)
  return step(draft)
}

// D66: past expiry the game only expires. Otherwise every overdue event runs in time order,
// so an alarm that fires late catches up in one step.
export function atAlarm(facts: TimerFacts, seen: Seen): Step {
  if (seen.now >= expiresAtOf(facts)) return { facts, pings: [], expire: true }
  const draft = draftOf(facts)
  const due: { at: number; run: () => void }[] = []
  if (facts.reminder === "waiting" && seen.now >= reminderAt(facts)) {
    due.push({
      at: reminderAt(facts),
      run: () => {
        remind(draft, seen, reminderAt(facts))
      },
    })
  }
  if (!facts.endingDue && seen.now >= endingAt(facts)) {
    due.push({
      at: endingAt(facts),
      run: () => {
        draft.facts.endingDue = true
        sendEndings(draft, seen, endingAt(facts))
      },
    })
  }
  for (const event of due.sort((first, second) => first.at - second.at)) event.run()
  // A15: whoever fell silent since the last look is away now, and gets what is owed.
  sendOwed(draft, seen)
  if (!isQuiet(seen.now)) release(draft, seen)
  return step(draft)
}

function somethingOwed(facts: TimerFacts, seats: readonly PlayerId[]): boolean {
  const endingOwed = facts.endingDue && seats.some((seat) => !facts.endingSentTo.includes(seat))
  return facts.reminder === "owed" || endingOwed
}

// D65: the earliest due event. Expiry is always one, so there is always a time.
export function nextDue(facts: TimerFacts, now: number, seats: readonly PlayerId[] = []): number {
  const times = [expiresAtOf(facts)]
  if (somethingOwed(facts, seats)) times.push(now + OWED_RECHECK_MS)
  if (facts.reminder === "waiting") times.push(reminderAt(facts))
  if (!facts.endingDue) times.push(endingAt(facts))
  if (Object.keys(facts.held).length > 0) times.push(isQuiet(now) ? quietEndsAt(now) : now)
  return Math.min(...times)
}
