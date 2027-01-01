import type { FrameMove, FrameReport, FrameRow } from "@onnu/protocol"
import type { PlaceId } from "../places/place-ids"
import type { TimeBand } from "../places/time-band"

type Scene = { place: PlaceId; band: TimeBand }
type Kept = Scene & { moves: Map<FrameMove, number[]> }

// D284: a frame slower than this can be seen.
const SLOW_FRAME_MS = 25
const FAST_SHARE = 0.1
const MIDDLE_SHARE = 0.5

function rowOf(move: FrameMove, times: readonly number[]): FrameRow {
  const sorted = [...times].sort((a, b) => a - b)
  const at = (share: number): number => Math.round(sorted[Math.floor(sorted.length * share)] ?? 0)
  return {
    move,
    count: sorted.length,
    fast: at(FAST_SHARE),
    median: at(MIDDLE_SHARE),
    worst: Math.round(sorted.at(-1) ?? 0),
    slow: sorted.filter((ms) => ms > SLOW_FRAME_MS).length,
  }
}

type FrameTimes = {
  add: (scene: Scene, move: FrameMove, times: readonly number[]) => void
  /** Everything since the last take, one report for each place and band. */
  take: () => FrameReport[]
}

// D297: the page's own frame times, kept in memory until they are sent.
export function createFrameTimes(): FrameTimes {
  const kept = new Map<string, Kept>()
  return {
    add: ({ place, band }, move, times) => {
      if (times.length === 0) return
      const key = `${place} ${band}`
      const scene = kept.get(key) ?? { place, band, moves: new Map<FrameMove, number[]>() }
      scene.moves.set(move, [...(scene.moves.get(move) ?? []), ...times])
      kept.set(key, scene)
    },
    take: () => {
      const reports = [...kept.values()].map(({ place, band, moves }) => ({
        place,
        band,
        rows: [...moves].map(([move, times]) => rowOf(move, times)),
      }))
      kept.clear()
      return reports
    },
  }
}
