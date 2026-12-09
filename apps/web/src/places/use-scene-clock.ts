import { useEffect, useRef, useState } from "react"
import type { PlaceId } from "./place-ids"
import { placeForDay } from "./place-for-day"
import { timeBand, type TimeBand } from "./time-band"

// D122: read on load and once a minute, so an open table turns at a band or day boundary.
export const SCENE_CHECK_MS = 60_000

type SceneClock = { place: PlaceId; band: TimeBand }

const deviceNow = (): Date => new Date()

function readClock(date: Date): SceneClock {
  return { place: placeForDay(date), band: timeBand(date.getHours()) }
}

export function useSceneClock(now: () => Date = deviceNow): SceneClock {
  const [clock, setClock] = useState<SceneClock>(() => readClock(now()))
  // Held in a ref so a table passing a new function on each render never restarts the minute.
  const latestNow = useRef(now)
  useEffect(() => {
    latestNow.current = now
  })
  useEffect(() => {
    const check = (): void => {
      const next = readClock(latestNow.current())
      // Same object while nothing changed, so the scene does not re-render every minute.
      setClock((current) =>
        current.place === next.place && current.band === next.band ? current : next
      )
    }
    const id = window.setInterval(check, SCENE_CHECK_MS)
    // A sleeping phone holds the interval back; read the clock the moment the page shows again.
    const onVisible = (): void => {
      if (!document.hidden) check()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])
  return clock
}
