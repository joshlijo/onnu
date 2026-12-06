import type { ReactNode } from "react"
import type { TimeBand } from "../time-band"
import type { Projector } from "./camera"
import { SHIRTS } from "./palette"
import { Stander } from "./room-sitters"
import { BACK_WALL } from "./views"

// bar-eye-four.js CROWD and bar-eye-parts.js atBar: how full the room is in each band, and the
// people standing at the counter with their backs to us.

/** How many sit at each table, far row then middle row, and where people stand at the bar. */
type Crowd = { far: readonly number[]; mid: readonly number[]; bar: readonly number[] }
export const CROWD: Record<TimeBand, Crowd> = {
  morning: { far: [0, 0, 0, 0], mid: [0, 0, 0], bar: [] },
  day: { far: [0, 2, 0, 0], mid: [2, 0, 0], bar: [1.3] },
  evening: {
    far: [4, 3, 4, 3],
    mid: [4, 4, 2],
    bar: [-3.9, -3.2, -2.1, -0.9, 0.4, 1.3, 2.6, 3.4, 4.1],
  },
  night: { far: [3, 0, 4, 2], mid: [4, 3, 0], bar: [-2.1, -0.9, 0.4, 2.6, 3.4] },
}

const AT_THE_BAR = BACK_WALL - 1.05

/** People standing at the counter with their backs to us. */
export function AtBar({
  pr,
  seed,
  band,
}: {
  pr: Projector
  seed: number
  band: TimeBand
}): ReactNode {
  return CROWD[band].bar.map((X, i) => (
    <Stander
      key={X}
      pr={pr}
      X={X}
      Y={AT_THE_BAR}
      shirt={SHIRTS[(i * 5 + 1) % SHIRTS.length] ?? SHIRTS[0]}
      seed={seed + i}
      back
      legs={i % 2 ? "#3a4a6a" : "#2e2a34"}
    />
  ))
}
