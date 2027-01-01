// D284: what counts as smooth while a card flies.
const MAX_MEDIAN_MS = 18
const SLOW_FRAME_MS = 25
const MAX_SLOW_PERCENT = 5

export type FrameStats = { median: number; over25Percent: number; worst: number }

const NOTHING_MEASURED: FrameStats = { median: Infinity, over25Percent: 100, worst: Infinity }

/** The times between frames, in ms, summed up. */
export function frameStats(intervals: readonly number[]): FrameStats {
  const sorted = [...intervals].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]
  const worst = sorted.at(-1)
  if (median === undefined || worst === undefined) return NOTHING_MEASURED
  const slow = sorted.filter((ms) => ms > SLOW_FRAME_MS).length
  return { median, over25Percent: (100 * slow) / sorted.length, worst }
}

export function passes({ median, over25Percent }: FrameStats): boolean {
  return median <= MAX_MEDIAN_MS && over25Percent <= MAX_SLOW_PERCENT
}
