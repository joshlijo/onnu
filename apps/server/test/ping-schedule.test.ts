import { describe, expect, it } from "vitest"
import {
  afterDeal,
  afterMove,
  afterPresence,
  atAlarm,
  nextDue,
} from "../src/schedule/ping-schedule"
import {
  EXPIRE_AFTER_MS,
  HOUR_MS,
  OWED_RECHECK_MS,
  parseTimerFacts,
  serialiseTimerFacts,
  type Seen,
  type TimerFacts,
} from "../src/schedule/timer-facts"
import { ist } from "./ist"

const SEATS = ["a", "b"]
const DEAL = ist("2026-11-27 10:00")
const MOVER = { id: "a", name: "Player A" }

function seen(now: number, here: string[] = []): Seen {
  return { seats: SEATS, here: new Set(here), now }
}

// A dealt game where A has the turn and both are here, so nothing was sent.
function dealt(at = DEAL): TimerFacts {
  return afterDeal("a", seen(at, ["a", "b"])).facts
}

describe("D67 which pings go when", () => {
  it("the turn passing to an away player pings them with the mover's name", () => {
    const step = afterMove(dealt(), "b", MOVER, seen(DEAL + HOUR_MS, ["a"]))
    expect(step.pings).toEqual([
      { playerId: "b", kind: "turn", actorName: "Player A", actorId: "a", expiresAt: null },
    ])
    expect(step.expire).toBe(false)
  })

  it("the first player after a deal is pinged if away", () => {
    expect(afterDeal("a", seen(DEAL, ["b"])).pings).toEqual([
      { playerId: "a", kind: "turn", actorName: null, actorId: null, expiresAt: null },
    ])
  })

  it("a turn passing to a here player sends nothing and owes nothing", () => {
    const step = afterMove(dealt(), "b", MOVER, seen(DEAL + HOUR_MS, ["a", "b"]))
    expect(step.pings).toEqual([])
    expect(afterPresence(step.facts, seen(DEAL + 2 * HOUR_MS, ["a"])).pings).toEqual([])
  })

  it("the same player keeping the turn does not restart the reminder", () => {
    const moved = afterMove(dealt(), "a", MOVER, seen(DEAL + HOUR_MS, ["a"]))
    expect(moved.facts.turnStartedAt).toBe(DEAL)
    expect(moved.pings).toEqual([])
    expect(nextDue(moved.facts, DEAL + HOUR_MS)).toBe(DEAL + 4 * HOUR_MS)
  })

  it("the reminder comes 4 hours after the turn began, once", () => {
    const facts = dealt()
    expect(nextDue(facts, DEAL)).toBe(DEAL + 4 * HOUR_MS)
    const early = atAlarm(facts, seen(DEAL + 4 * HOUR_MS - 1))
    expect(early.pings).toEqual([])
    const due = atAlarm(facts, seen(DEAL + 4 * HOUR_MS))
    expect(due.pings).toEqual([
      { playerId: "a", kind: "reminder", actorName: null, actorId: null, expiresAt: null },
    ])
    expect(atAlarm(due.facts, seen(DEAL + 5 * HOUR_MS)).pings).toEqual([])
  })

  it("a reminder due while here is sent when they go away", () => {
    const owed = atAlarm(dealt(), seen(DEAL + 4 * HOUR_MS, ["a"]))
    expect(owed.pings).toEqual([])
    expect(owed.facts.reminder).toBe("owed")
    const away = afterPresence(owed.facts, seen(DEAL + 5 * HOUR_MS))
    expect(away.pings).toEqual([
      { playerId: "a", kind: "reminder", actorName: null, actorId: null, expiresAt: null },
    ])
    expect(afterPresence(away.facts, seen(DEAL + 6 * HOUR_MS)).pings).toEqual([])
  })

  it("an owed reminder is dropped once the turn has passed", () => {
    const owed = atAlarm(dealt(), seen(DEAL + 4 * HOUR_MS, ["a"]))
    const moved = afterMove(owed.facts, "b", MOVER, seen(DEAL + 5 * HOUR_MS, ["a", "b"]))
    expect(afterPresence(moved.facts, seen(DEAL + 6 * HOUR_MS, ["b"])).pings).toEqual([])
  })

  it("the warning goes 12 hours before expiry to every away seat, with the expiry time", () => {
    const facts = atAlarm(dealt(), seen(DEAL + 4 * HOUR_MS, ["a"])).facts
    const warningAt = DEAL + 60 * HOUR_MS
    // A15: an owed reminder brings the next look forward; without it, the warning is next.
    expect(nextDue({ ...facts, reminder: "done" }, DEAL + 4 * HOUR_MS)).toBe(warningAt)
    const step = atAlarm(facts, seen(warningAt, ["a"]))
    expect(step.pings).toEqual([
      {
        playerId: "b",
        kind: "ending",
        actorName: null,
        actorId: null,
        expiresAt: DEAL + EXPIRE_AFTER_MS,
      },
    ])
    // A, who was here, is owed it and gets it on leaving.
    expect(afterPresence(step.facts, seen(warningAt + HOUR_MS / 2)).pings).toEqual([
      { playerId: "a", kind: "reminder", actorName: null, actorId: null, expiresAt: null },
      {
        playerId: "a",
        kind: "ending",
        actorName: null,
        actorId: null,
        expiresAt: DEAL + EXPIRE_AFTER_MS,
      },
    ])
  })

  it("a move after the warning resets it", () => {
    const warningAt = DEAL + 60 * HOUR_MS
    const warned = atAlarm(dealt(), seen(warningAt, ["a", "b"]))
    const moved = afterMove(warned.facts, "b", MOVER, seen(warningAt + HOUR_MS, ["a", "b"]))
    expect(moved.facts.endingDue).toBe(false)
    expect(moved.facts.endingSentTo).toEqual([])
    expect(nextDue(moved.facts, warningAt + HOUR_MS)).toBe(
      Math.min(warningAt + HOUR_MS + 4 * HOUR_MS, warningAt + HOUR_MS + 60 * HOUR_MS)
    )
  })
})

describe("A15 owed pings and silence", () => {
  it("an alarm sends what is owed to a player now away", () => {
    const owed = atAlarm(dealt(), seen(DEAL + 4 * HOUR_MS, ["a"]))
    expect(owed.facts.reminder).toBe("owed")
    expect(atAlarm(owed.facts, seen(DEAL + 4 * HOUR_MS + OWED_RECHECK_MS)).pings).toEqual([
      { playerId: "a", kind: "reminder", actorName: null, actorId: null, expiresAt: null },
    ])
  })

  it("nextDue looks again soon while something is owed", () => {
    const owed = atAlarm(dealt(), seen(DEAL + 4 * HOUR_MS, ["a"])).facts
    const now = DEAL + 4 * HOUR_MS
    expect(nextDue(owed, now, SEATS)).toBe(now + OWED_RECHECK_MS)
    const warned = atAlarm({ ...owed, reminder: "done" }, seen(DEAL + 60 * HOUR_MS, ["a", "b"]))
    expect(nextDue(warned.facts, DEAL + 60 * HOUR_MS, SEATS)).toBe(
      DEAL + 60 * HOUR_MS + OWED_RECHECK_MS
    )
    expect(nextDue({ ...owed, reminder: "done" }, now, SEATS)).toBe(DEAL + 60 * HOUR_MS)
  })
})

describe("D68 quiet hours", () => {
  it("a ping at 05:00 is held until 08:00", () => {
    const late = afterMove(dealt(), "b", MOVER, seen(ist("2026-11-28 05:00"), ["a"]))
    expect(late.pings).toEqual([])
    expect(nextDue(late.facts, ist("2026-11-28 05:00"))).toBe(ist("2026-11-28 08:00"))
    const morning = atAlarm(late.facts, seen(ist("2026-11-28 08:00")))
    expect(morning.pings).toEqual([
      { playerId: "b", kind: "turn", actorName: "Player A", actorId: "a", expiresAt: null },
    ])
    expect(morning.facts.held).toEqual({})
  })

  it("a turn ping held at 02:00 is replaced by the 06:00 reminder, so 08:00 buzzes once", () => {
    const late = afterMove(dealt(), "b", MOVER, seen(ist("2026-11-28 02:00"), ["a"]))
    expect(nextDue(late.facts, ist("2026-11-28 02:00"))).toBe(ist("2026-11-28 06:00"))
    const reminded = atAlarm(late.facts, seen(ist("2026-11-28 06:00")))
    expect(nextDue(reminded.facts, ist("2026-11-28 06:00"))).toBe(ist("2026-11-28 08:00"))
    expect(atAlarm(reminded.facts, seen(ist("2026-11-28 08:00"))).pings).toEqual([
      { playerId: "b", kind: "reminder", actorName: null, actorId: null, expiresAt: null },
    ])
  })

  it("an alarm that fires late after quiet hours still buzzes once", () => {
    const late = afterMove(dealt(), "b", MOVER, seen(ist("2026-11-28 02:00"), ["a"]))
    // The 06:00 reminder alarm never ran; the next one comes at 09:00.
    const morning = atAlarm(late.facts, seen(ist("2026-11-28 09:00"), ["a"]))
    expect(morning.pings).toEqual([
      { playerId: "b", kind: "reminder", actorName: null, actorId: null, expiresAt: null },
    ])
  })

  it("an event due before quiet hours that runs inside them is held", () => {
    // B's turn began at 18:30, so the reminder fell due at 22:30; the alarm runs at 23:30.
    const facts = afterMove(dealt(), "b", MOVER, seen(ist("2026-11-27 18:30"), ["a", "b"])).facts
    const late = atAlarm(facts, seen(ist("2026-11-27 23:30"), ["a"]))
    expect(late.pings).toEqual([])
    expect(late.facts.held.b).toEqual({
      kind: "reminder",
      actorName: null,
      actorId: null,
      withEnding: false,
    })
  })

  it("a later held ping replaces an earlier one, and a held warning rides along", () => {
    // The warning falls due at 02:00 and B's reminder at 02:30, both inside quiet hours.
    const lastMoveAt = ist("2026-11-25 14:00")
    const facts: TimerFacts = {
      lastMoveAt,
      turnPlayer: "b",
      turnStartedAt: ist("2026-11-27 22:30"),
      reminder: "waiting",
      endingDue: false,
      endingSentTo: [],
      held: {},
    }
    const warned = atAlarm(facts, seen(ist("2026-11-28 02:00")))
    expect(warned.pings).toEqual([])
    expect(warned.facts.endingSentTo).toEqual(["a", "b"])
    expect(nextDue(warned.facts, ist("2026-11-28 02:00"))).toBe(ist("2026-11-28 02:30"))
    const reminded = atAlarm(warned.facts, seen(ist("2026-11-28 02:30")))
    expect(reminded.facts.held.b).toEqual({
      kind: "reminder",
      actorName: null,
      actorId: null,
      withEnding: true,
    })
    const morning = atAlarm(reminded.facts, seen(ist("2026-11-28 08:00")))
    const expiresAt = lastMoveAt + EXPIRE_AFTER_MS
    expect(morning.pings).toEqual([
      { playerId: "a", kind: "ending", actorName: null, actorId: null, expiresAt },
      { playerId: "b", kind: "reminder", actorName: null, actorId: null, expiresAt },
    ])
  })

  it("a held turn ping is dropped at 08:00 if the turn has passed, but its warning is still sent", () => {
    const night = ist("2026-11-28 02:00")
    const lastMoveAt = night - 60 * HOUR_MS
    const facts: TimerFacts = {
      lastMoveAt,
      turnPlayer: "a",
      turnStartedAt: night - HOUR_MS,
      reminder: "waiting",
      endingDue: true,
      endingSentTo: ["a", "b"],
      held: { b: { kind: "turn", actorName: "Player A", actorId: "a", withEnding: true } },
    }
    const morning = atAlarm(facts, seen(ist("2026-11-28 08:00"), ["a"]))
    expect(morning.pings).toContainEqual({
      playerId: "b",
      kind: "ending",
      actorName: null,
      actorId: null,
      expiresAt: lastMoveAt + EXPIRE_AFTER_MS,
    })
    expect(morning.pings.some((ping) => ping.kind === "turn")).toBe(false)
  })
})

describe("D66 expiry", () => {
  it("an alarm past expiry only expires", () => {
    const step = atAlarm(dealt(), seen(DEAL + 100 * HOUR_MS))
    expect(step).toMatchObject({ expire: true, pings: [] })
    expect(atAlarm(dealt(), seen(DEAL + EXPIRE_AFTER_MS)).expire).toBe(true)
    expect(atAlarm(dealt(), seen(DEAL + EXPIRE_AFTER_MS - 1)).expire).toBe(false)
  })
})

describe("D65 next due time", () => {
  it("nextDue picks the earliest of reminder, warning, expiry and 08:00", () => {
    const facts = dealt()
    expect(nextDue(facts, DEAL)).toBe(DEAL + 4 * HOUR_MS)
    const reminded = { ...facts, reminder: "done" as const }
    expect(nextDue(reminded, DEAL)).toBe(DEAL + 60 * HOUR_MS)
    expect(nextDue({ ...reminded, endingDue: true }, DEAL)).toBe(DEAL + EXPIRE_AFTER_MS)
    const held = {
      ...reminded,
      endingDue: true,
      held: { b: { kind: "turn" as const, actorName: null, actorId: null, withEnding: false } },
    }
    expect(nextDue(held, ist("2026-11-28 01:00"))).toBe(ist("2026-11-28 08:00"))
    // A held ping outside quiet hours (an alarm that ran late) is due at once.
    expect(nextDue(held, DEAL)).toBe(DEAL)
  })

  it("facts survive serialise and parse, and bad JSON parses to null", () => {
    const facts: TimerFacts = {
      ...dealt(),
      endingSentTo: ["b"],
      held: { a: { kind: "reminder", actorName: null, actorId: null, withEnding: true } },
    }
    expect(parseTimerFacts(serialiseTimerFacts(facts))).toEqual(facts)
    expect(parseTimerFacts("{")).toBeNull()
    expect(parseTimerFacts(JSON.stringify({ ...facts, reminder: "maybe" }))).toBeNull()
    expect(parseTimerFacts(JSON.stringify({ ...facts, extra: 1 }))).toBeNull()
    expect(parseTimerFacts(JSON.stringify({ ...facts, held: { a: { kind: "x" } } }))).toBeNull()
  })
})

describe("D195 a ping stored before the mover's id was kept", () => {
  it("still parses, and goes out with no id", () => {
    const old = {
      ...dealt(),
      held: { b: { kind: "turn", actorName: "Player A", withEnding: false } },
    }
    expect(parseTimerFacts(JSON.stringify(old))?.held.b).toEqual({
      kind: "turn",
      actorName: "Player A",
      actorId: null,
      withEnding: false,
    })
  })

  it("keeps the id through quiet hours", () => {
    const night = ist("2026-11-27 23:30")
    const held = afterMove(dealt(night), "b", MOVER, seen(night, ["a"])).facts
    expect(parseTimerFacts(serialiseTimerFacts(held))?.held.b?.actorId).toBe("a")
  })
})
