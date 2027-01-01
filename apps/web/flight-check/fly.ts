import { animate } from "motion/react"
import { FLIGHT_MS, PILE_LANDING_EASE, startScale } from "../src/table/flights"

// D288: the game's own flight (pile-flight.tsx), from a seat's place to the pile's.

const SEAT_CARD_PX = 54.4
const PILE_CARD_PX = 86.4
const SEAT = { across: 0.5, down: 0.14 }
const PILE = { across: 0.58, down: 0.38 }
// Frames are still counted for this long after the landing, where a jump would show.
const AFTER_LANDING_MS = 120
const GAP_MS = 100
const MS_PER_SECOND = 1000

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

async function flyOnce(card: HTMLElement): Promise<void> {
  const { innerWidth: w, innerHeight: h } = window
  await animate(
    card,
    {
      x: [w * SEAT.across, w * PILE.across],
      y: [h * SEAT.down, h * PILE.down],
      scale: [startScale(SEAT_CARD_PX, PILE_CARD_PX), 1],
      opacity: [1, 1],
    },
    { duration: FLIGHT_MS / MS_PER_SECOND, ease: PILE_LANDING_EASE }
  ).finished
  await wait(AFTER_LANDING_MS)
}

/** The times between frames while `during` runs, in ms. */
export async function frameTimes(during: () => Promise<void>): Promise<number[]> {
  const times: number[] = []
  let last: number | null = null
  let running = true
  const tick = (now: number): void => {
    if (!running) return
    if (last !== null) times.push(now - last)
    last = now
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  await during()
  running = false
  return times
}

/** One flight to warm up, then `count` timed ones. */
export async function timeFlights(card: HTMLElement, count: number): Promise<number[]> {
  await flyOnce(card)
  const times: number[] = []
  for (let flight = 0; flight < count; flight += 1) {
    await wait(GAP_MS)
    times.push(...(await frameTimes(() => flyOnce(card))))
  }
  return times
}

const IDLE_MS = 1000
/** The screen's own pace with nothing drawn; about 33 ms means Low Power Mode. */
export const idleTimes = (): Promise<number[]> => frameTimes(() => wait(IDLE_MS))
