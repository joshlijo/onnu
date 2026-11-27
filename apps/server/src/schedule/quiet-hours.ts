// D68: IST is a fixed UTC+05:30 with no daylight saving, so no time-zone data is needed.
export const IST_OFFSET_MS = 19_800_000
export const QUIET_START_HOUR = 23
export const QUIET_END_HOUR = 8
const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS

function istHour(now: number): number {
  const sinceIstMidnight = (((now + IST_OFFSET_MS) % DAY_MS) + DAY_MS) % DAY_MS
  return Math.floor(sinceIstMidnight / HOUR_MS)
}

// 23:00 is quiet; 08:00 is not.
export function isQuiet(now: number): boolean {
  const hour = istHour(now)
  return hour >= QUIET_START_HOUR || hour < QUIET_END_HOUR
}

// The next 08:00 IST at or after `now`.
export function quietEndsAt(now: number): number {
  const istNow = now + IST_OFFSET_MS
  const istMidnight = istNow - (((istNow % DAY_MS) + DAY_MS) % DAY_MS)
  const todayEnd = istMidnight + QUIET_END_HOUR * HOUR_MS
  return (istNow <= todayEnd ? todayEnd : todayEnd + DAY_MS) - IST_OFFSET_MS
}
