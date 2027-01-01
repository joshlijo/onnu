import type { ReactNode } from "react"
import { Fill } from "../draw/paint"
import { f, pts, rough } from "../draw/paths"
import { Stars } from "../draw/scenery"
import type { TimeBand } from "../time-band"
import type { Projector } from "./camera"
import {
  COUNTER_DEPTH,
  COUNTER_TOP,
  PENDANT_DEPTH,
  PENDANT_DROP,
  PENDANTS,
  SHELF_TOP,
} from "./eye-room"
import { Halo } from "./halo"
import { BAR } from "./palette"
import { BACK_WALL, FLOOR } from "./views"

// bar-eye-four.js eyeLight: each band's light, laid over the room before our table, placed from
// the room's camera so it lands on the bar and the lamps.

const BACK_BAR_HALF = 5.6
const NEAR_FLOOR_DEPTH = 1.4
// Where the chandelier hangs, in metres (bar-ground-four.js).
export const CHANDELIER = [1.7, 4.6, 1.9] as const
const SUNBEAMS = [
  [1080, 1300, 700, 960],
  [860, 1040, 500, 660],
  [1380, 1560, 1000, 1180],
] as const

function Morning({ pr }: { pr: Projector }): ReactNode {
  const shelf = pr(0, BACK_WALL, SHELF_TOP)[1]
  const counter = pr(0, COUNTER_DEPTH, COUNTER_TOP)[1]
  const left = pr(-BACK_BAR_HALF, BACK_WALL, 0)[0]
  const right = pr(BACK_BAR_HALF, BACK_WALL, 0)[0]
  const floorNear = pr(0, NEAR_FLOOR_DEPTH, FLOOR)[1]
  return (
    <>
      <rect width="1600" height="900" fill="#b8c8dc" opacity=".22" />
      <rect
        x={f(left)}
        y={f(shelf)}
        width={f(right - left)}
        height={f(counter - shelf)}
        fill="#4a5060"
        opacity=".55"
      />
      {SUNBEAMS.map(([a, b, c, d], i) => (
        <Fill
          key={a}
          d={rough(pts([a, 0, b, 0, d, floorNear, c, floorNear]), 2, 1500 + i)}
          fill="#fff2cc"
          opacity={0.16}
        />
      ))}
    </>
  )
}

/** Dust in the morning's sunbeams, some of it twinkling; drawn straight after the light. */
export function MorningDust({ pr }: { pr: Projector }): ReactNode {
  const shelf = pr(0, BACK_WALL, SHELF_TOP)[1]
  const floorNear = pr(0, NEAR_FLOOR_DEPTH, FLOOR)[1]
  return (
    <Stars
      count={40}
      x={300}
      y={shelf}
      w={1300}
      h={floorNear - shelf}
      seed={1510}
      fill="#fff6dc"
      rMax={1.4}
    />
  )
}

function Day({ pr }: { pr: Projector }): ReactNode {
  const shelf = pr(0, BACK_WALL, SHELF_TOP)[1]
  const counter = pr(0, COUNTER_DEPTH, COUNTER_TOP)[1]
  return (
    <>
      <rect width="1600" height="900" fill="#fff6e0" opacity=".12" />
      <Halo x={800} y={(shelf + counter) / 2} rx={900} ry={200} colour="#fff6dc" opacity={0.25} />
    </>
  )
}

function Night({ pr }: { pr: Projector }): ReactNode {
  const shelf = pr(0, BACK_WALL, SHELF_TOP)[1]
  const counter = pr(0, COUNTER_DEPTH, COUNTER_TOP)[1]
  const chandelier = pr(...CHANDELIER)
  return (
    <>
      <rect width="1600" height="900" fill="#120818" opacity=".58" />
      <Halo x={800} y={(shelf + counter) / 2} rx={820} ry={120} colour={BAR.glow} opacity={0.45} />
      {PENDANTS.map((X) => {
        const p = pr(X, PENDANT_DEPTH, PENDANT_DROP)
        return (
          <Halo key={X} x={f(p[0])} y={f(p[1])} rx={60} ry={50} colour="#ffe0a0" opacity={0.7} />
        )
      })}
      <Halo
        x={f(chandelier[0])}
        y={f(chandelier[1])}
        rx={190}
        ry={130}
        colour="#ffcf6b"
        opacity={0.6}
      />
    </>
  )
}

/** The band's light over the room; the evening is lit by the room's own lamps. */
export function RoomLight({ pr, band }: { pr: Projector; band: TimeBand }): ReactNode {
  if (band === "morning") return <Morning pr={pr} />
  if (band === "day") return <Day pr={pr} />
  if (band === "night") return <Night pr={pr} />
  return null
}
