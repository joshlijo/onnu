import { useEffect, useState } from "react"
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
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = readClock(now())
      // Same object while nothing changed, so the scene does not re-render every minute.
      setClock((current) =>
        current.place === next.place && current.band === next.band ? current : next
      )
    }, SCENE_CHECK_MS)
    return () => {
      window.clearInterval(id)
    }
  }, [now])
  return clock
}
