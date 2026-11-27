export type TimeOfDay = "day" | "night"

// D22, D59: by the device's local hour.
export const DAY_START_HOUR = 6
export const NIGHT_START_HOUR = 18

export function timeOfDay(hour: number): TimeOfDay {
  return hour >= DAY_START_HOUR && hour < NIGHT_START_HOUR ? "day" : "night"
}
