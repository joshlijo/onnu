// D128 the phone gate: the bar's evening passes at 50 fps or more, on screen within 2 seconds
// of opening, with the frame rate measured over 10 seconds.
export const GATE_FPS = 50
export const GATE_SHOWN_MS = 2000
export const MEASURE_MS = 10_000

const MS_PER_SECOND = 1000

/** Frames drawn per second between the first and last animation-frame stamp, rounded down. */
export function framesPerSecond(stamps: readonly number[]): number {
  const first = stamps[0]
  const last = stamps.at(-1)
  if (first === undefined || last === undefined || last <= first) return 0
  return Math.floor(((stamps.length - 1) * MS_PER_SECOND) / (last - first))
}

/** D128's pass mark. Movers held still by reduce motion cost nothing, so they never pass. */
export function passesGate({
  shownMs,
  fps,
  still,
}: {
  shownMs: number
  fps: number
  still: boolean
}): boolean {
  return !still && shownMs <= GATE_SHOWN_MS && fps >= GATE_FPS
}
