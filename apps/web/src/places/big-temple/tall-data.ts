import { STRIP_BASE } from "../filter-coffee/tall-shared"
import type { TimeBand } from "../time-band"
import type { StrollSpec } from "./pilgrims"

// The tall Big Temple's sun place for each band and its walking pilgrims (temple-tall-four.js).

export const SUNS: Record<TimeBand, { x: number; y: number; r: number }> = {
  morning: { x: 74, y: 330, r: 40 },
  day: { x: 70, y: 96, r: 36 },
  evening: { x: 84, y: 372, r: 58 },
  night: { x: 0, y: 0, r: 0 },
}
export const PILGRIMS: readonly StrollSpec[] = [
  {
    x: 60,
    y: STRIP_BASE + 36,
    scale: 0.62,
    dir: 1,
    duration: 60,
    cloth: "#f4efe6",
    top: "#f4efe6",
    basket: false,
    seed: 1,
  },
  {
    x: 150,
    y: STRIP_BASE + 44,
    scale: 0.64,
    dir: 1,
    duration: 66,
    cloth: "#c0392b",
    top: "#e8a33a",
    basket: true,
    seed: 2,
  },
  {
    x: 300,
    y: STRIP_BASE + 52,
    scale: 0.7,
    dir: -1,
    duration: 70,
    cloth: "#2e6fa3",
    top: "#f4efe6",
    basket: false,
    seed: 3,
  },
  {
    x: 380,
    y: STRIP_BASE + 40,
    scale: 0.62,
    dir: -1,
    duration: 58,
    cloth: "#7a3b95",
    top: "#e85a9a",
    basket: true,
    seed: 4,
  },
]
