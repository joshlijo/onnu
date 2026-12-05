import { WEEK, type PlaceId } from "./place-ids"

// D121: the day turns at 05:00, so a night band belongs to the evening before it.
export const DAY_TURN_HOUR = 5

const DAYS_IN_WEEK = 7
const ONE_DAY_BACK = DAYS_IN_WEEK - 1

// Steps the weekday back instead of subtracting hours, so a daylight-saving change cannot shift it.
export function placeForDay(date: Date): PlaceId {
  const day = date.getDay()
  const weekday = date.getHours() < DAY_TURN_HOUR ? (day + ONE_DAY_BACK) % DAYS_IN_WEEK : day
  return WEEK[weekday] ?? "beach"
}
