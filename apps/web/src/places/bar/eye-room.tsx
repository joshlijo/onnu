import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { f, pts, rough } from "../draw/paths"
import type { Projector } from "./camera"
import { BackBar } from "./back-bar"
import { Bricks, Pillar } from "./bricks"
import { OctFloor } from "./floor"
import { BAR } from "./palette"
import { Stand } from "./people"
import { BarCounter, Pendant } from "./room-parts"
import { BACK_WALL, CEILING, EYE_LINE, FLOOR, ppm } from "./views"

// bar-eye-parts.js eyeRoom: the far end of the room at eye level, painted flat at the back wall's
// depth: the ceiling and its beams, the brick wall, the backlit bar and its counter, the tiles.

export const SHELF_TOP = 1.55
export const COUNTER_TOP = 0.35
export const COUNTER_DEPTH = BACK_WALL - 0.6
const BEAMS = [1.6, 2.4, 3.4, 4.8, 6.6] as const
const BEAM_HALF_SPAN = 9
const BARTENDERS = [-2.4, 1.9] as const
const STAFF = "#1e1e22"
export const PENDANTS = [-3.6, -1.2, 1.2, 3.6] as const
export const PENDANT_DEPTH = BACK_WALL - 1.2
export const PENDANT_DROP = 1.75
const PILLARS = [
  [-4.4, 1],
  [4.4, -1],
] as const
const PILLAR_DEPTH = 6.2
// A standing person's units are about 1.28 cm each.
export const STANDING_SCALE = 0.0128
const FLOOR_FALL = 0.82

/** The ceiling, beams coming towards us so the upper half reads as a room, not a sky. */
function Ceiling({ pr, seed, top }: { pr: Projector; seed: number; top: number }): ReactNode {
  return (
    <>
      <rect width="1600" height={f(top)} fill={BAR.ceil} />
      {BEAMS.map((Y, i) => {
        const a = pr(-BEAM_HALF_SPAN, Y, CEILING)
        const b = pr(BEAM_HALF_SPAN, Y, CEILING)
        const t = Math.max(3, ppm(pr, 0, Y) * 0.12)
        const beam = pts([a[0], a[1] - t, b[0], b[1] - t, b[0], b[1], a[0], a[1]])
        return (
          <g key={Y}>
            <Fill d={rough(beam, 1, seed + i)} fill={BAR.woodDk} />
            <Stroke
              d={`M${String(f(a[0]))} ${String(f(a[1]))}L${String(f(b[0]))} ${String(f(b[1]))}`}
              stroke="#6a4024"
              width={2}
              opacity={0.7}
            />
          </g>
        )
      })}
    </>
  )
}

export function EyeRoom(props: { pr: Projector; seed: number; bartenders: boolean }): ReactNode {
  const { pr, seed, bartenders } = props
  const top = pr(0, BACK_WALL, CEILING)[1]
  const shelfTop = pr(0, BACK_WALL, SHELF_TOP)[1]
  const counterTop = pr(0, COUNTER_DEPTH, COUNTER_TOP)[1]
  const floor = pr(0, COUNTER_DEPTH, FLOOR)[1]
  const xs = (X: number): number => pr(X, BACK_WALL, 0)[0]
  return (
    <>
      <rect width="1600" height="900" fill={BAR.wall} />
      <Ceiling pr={pr} seed={seed} top={top} />
      <Bricks
        x={0}
        y={top}
        w={1600}
        h={shelfTop - top + 20}
        seed={seed + 9}
        lit={0.25}
        litSide={1}
      />
      <BackBar
        x0={xs(-5.6)}
        x1={xs(5.6)}
        y0={shelfTop}
        y1={counterTop - 8}
        rows={3}
        seed={seed + 2}
      />
      {bartenders
        ? BARTENDERS.map((X, i) => {
            const p = pr(X, BACK_WALL - 0.3, FLOOR)
            const s = ppm(pr, X, BACK_WALL - 0.3) * STANDING_SCALE
            return (
              <Stand
                key={X}
                x={p[0]}
                y={p[1]}
                s={s}
                shirt={STAFF}
                seed={seed + 3 + i}
                legs={STAFF}
              />
            )
          })
        : null}
      <BarCounter x0={xs(-6.4)} x1={xs(6.4)} yt={counterTop} yb={floor} seed={seed + 5} />
      <OctFloor hy={EYE_LINE} vx={800} yTop={floor} h={FLOOR_FALL} seed={seed + 6} />
      <rect y={f(floor)} width="1600" height={f(900 - floor)} fill="#3a2418" opacity=".32" />
      {PENDANTS.map((X, i) => {
        const a = pr(X, PENDANT_DEPTH, CEILING)
        const b = pr(X, PENDANT_DEPTH, PENDANT_DROP)
        const s = ppm(pr, X, PENDANT_DEPTH) * 0.009
        return (
          <Pendant
            key={X}
            x={f(a[0])}
            y0={f(a[1])}
            y1={f(b[1])}
            s={s}
            seed={seed + 10 + i}
            cone={110}
          />
        )
      })}
      {PILLARS.map(([X, side], i) => {
        const a = pr(X, PILLAR_DEPTH, CEILING)
        const b = pr(X, PILLAR_DEPTH, FLOOR)
        const w = ppm(pr, X, PILLAR_DEPTH) * 0.5
        return (
          <Pillar
            key={X}
            x={f(a[0] - w / 2)}
            y0={f(a[1])}
            y1={f(b[1])}
            w={f(w)}
            seed={seed + 7 + i}
            lit={0.35}
            litSide={side}
          />
        )
      })}
    </>
  )
}
