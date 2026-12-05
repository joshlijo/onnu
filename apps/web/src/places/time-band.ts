export type TimeBand = "morning" | "day" | "evening" | "night"

export const TIME_BANDS: readonly TimeBand[] = ["morning", "day", "evening", "night"]

// D122: by the device's local hour.
export const MORNING_START_HOUR = 5
export const DAY_START_HOUR = 10
export const EVENING_START_HOUR = 16
export const NIGHT_START_HOUR = 21

export function timeBand(hour: number): TimeBand {
  if (hour >= NIGHT_START_HOUR || hour < MORNING_START_HOUR) return "night"
  if (hour >= EVENING_START_HOUR) return "evening"
  if (hour >= DAY_START_HOUR) return "day"
  return "morning"
}

// D127: the flat colour shown before a place's chunk arrives, or if it never does. Each is the
// filter coffee mockup's base fill for that band (docs/mockups/places/coffee-day.js, coffee.js).
export const BAND_BASE: Record<TimeBand, string> = {
  morning: "#ece6d8",
  day: "#e6f0d6",
  evening: "#8a7a8e",
  night: "#121838",
}
