export type TimeOfDay = "dawn" | "day" | "golden" | "night"

// D106: by the device's local hour.
export const DAWN_START_HOUR = 6
export const DAY_START_HOUR = 7
export const GOLDEN_START_HOUR = 17
export const NIGHT_START_HOUR = 18

export function timeOfDay(hour: number): TimeOfDay {
  if (hour >= NIGHT_START_HOUR || hour < DAWN_START_HOUR) return "night"
  if (hour >= GOLDEN_START_HOUR) return "golden"
  if (hour >= DAY_START_HOUR) return "day"
  return "dawn"
}
