import { useEffect, useState } from "react"
import { timeOfDay, type TimeOfDay } from "./time-of-day"

// D59: read on load and once a minute, so an evening game turns to night at 18:00.
export const TIME_CHECK_MS = 60_000

const deviceNow = (): Date => new Date()

export function useTimeOfDay(now: () => Date = deviceNow): TimeOfDay {
  const [mode, setMode] = useState<TimeOfDay>(() => timeOfDay(now().getHours()))
  useEffect(() => {
    const id = window.setInterval(() => {
      setMode(timeOfDay(now().getHours()))
    }, TIME_CHECK_MS)
    return () => {
      window.clearInterval(id)
    }
  }, [now])
  return mode
}
