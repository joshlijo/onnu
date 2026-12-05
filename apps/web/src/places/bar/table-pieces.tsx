import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, f, rng, rough, scallop, smooth, wob, type Point } from "../draw/paths"
import { arcPts, ell, ring, xy, type Projector } from "./camera"
import { BAR } from "./palette"

// bar-seat.js and bar-food.js: the pieces every object on our table is built from.

type At = { pr: Projector; X: number; Y: number; seed: number }
const SHADOW = "#2a1a2a"

export function TableShadow({
  pr,
  X,
  Y,
  r,
  seed,
  opacity = 0.26,
}: At & { r: number; opacity?: number }): ReactNode {
  return (
    <Fill
      d={wob(ring(pr, X - r * 0.35, Y + r * 0.15, 0, r * 1.15), 0.6, seed)}
      fill={SHADOW}
      opacity={opacity}
    />
  )
}

/** An upright cylinder from height z0 (radius r0) to z1 (radius r1). */
export function Cyl(
  props: At & { r0: number; r1: number; z0: number; z1: number; fill: string; opacity?: number }
): ReactNode {
  const { pr, X, Y, r0, r1, z0, z1, fill, seed, opacity } = props
  const a = ell(pr, X, Y, z0, r0)
  const b = ell(pr, X, Y, z1, r1)
  const outline: Point[] = [
    [b.cx - b.rx, b.cy],
    ...arcPts(a, Math.PI, 0),
    [b.cx + b.rx, b.cy],
    ...arcPts(b, 0, -Math.PI).slice(1, -1),
  ]
  return <Fill d={wob(outline, 0.4, seed)} fill={fill} opacity={opacity} />
}

/** A flat disc at height Z. */
export function Disc({
  pr,
  X,
  Y,
  Z,
  r,
  fill,
  seed,
  opacity,
}: At & { Z: number; r: number; fill: string; opacity?: number }): ReactNode {
  return <Fill d={wob(ring(pr, X, Y, Z, r), 0.5, seed)} fill={fill} opacity={opacity} />
}

/** A beer bottle cap lying on the marble. */
export function Cap({ pr, X, Y, seed }: At): ReactNode {
  const e = ell(pr, X, Y, 0.002, 0.014)
  const crimped = scallop(e.cx, e.cy, e.rx, 10, e.rx * 0.12).map(([x, y]): Point => [
    x,
    e.cy + ((y - e.cy) * e.ry) / e.rx,
  ])
  return (
    <>
      <Fill d={wob(crimped, 0.3, seed)} fill="#c8a040" />
      <Fill d={blob(e.cx, e.cy, e.rx * 0.7, e.ry * 0.7, 0.3, seed + 1)} fill="#a88028" />
    </>
  )
}

/** A ring a glass left on the marble. */
export function Stain({ pr, X, Y, r, seed }: At & { r: number }): ReactNode {
  return (
    <Stroke d={wob(ring(pr, X, Y, 0, r), 0.6, seed)} stroke="#c89a5a" width={2} opacity={0.35} />
  )
}

/** Drops of condensation on a cold glass. */
export function Dew({
  x,
  y,
  w,
  h,
  count,
  seed,
}: {
  x: number
  y: number
  w: number
  h: number
  count: number
  seed: number
}): ReactNode {
  const next = rng(seed)
  return Array.from({ length: count }, (_, i) => (
    <circle
      key={i}
      cx={f(x + next() * w)}
      cy={f(y + next() * h)}
      r={f(1 + next() * 1.8)}
      fill="#fff6e0"
      opacity={(0.4 + next() * 0.5).toFixed(2)}
    />
  ))
}

export function SteelPlate({ pr, X, Y, r, seed }: At & { r: number }): ReactNode {
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={r} seed={seed} opacity={0.24} />
      <Disc pr={pr} X={X} Y={Y} Z={0.004} r={r} fill="#c6ccd0" seed={seed + 1} />
      <Disc pr={pr} X={X} Y={Y} Z={0.007} r={r * 0.82} fill="#a4acb2" seed={seed + 2} />
      <Stroke
        d={smooth(arcPts(ell(pr, X, Y, 0.007, r * 0.92), Math.PI * 1.05, Math.PI * 1.65, 6), false)}
        stroke="#ffffff"
        width={3}
        opacity={0.75}
      />
      <Stroke
        d={smooth(arcPts(ell(pr, X, Y, 0.004, r * 0.98), Math.PI * 0.1, Math.PI * 0.6, 6), false)}
        stroke="#7d868c"
        width={2}
        opacity={0.5}
      />
    </>
  )
}

const clamp = (v: number, half: number): number => Math.max(-half, Math.min(half, v))

/** bar-seat.js marble3: our white marble table top, veined, its far edge catching the light. */
export function Marble({
  pr,
  seed,
  half = 0.4,
}: {
  pr: Projector
  seed: number
  half?: number
}): ReactNode {
  const next = rng(seed)
  const corners: Point[] = [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
  ]
  const top = (z: number): Point[] => corners.map(([x, y]) => pr(x, y, z))
  const veins = Array.from({ length: 10 }, (_, i) => {
    const x0 = -half + next() * half * 2
    const y0 = -half + next() * half * 2
    const line: Point[] = []
    for (let k = 0; k < 6; k++) {
      const x = clamp(x0 + k * 0.08 + (next() - 0.5) * 0.04, half)
      const y = clamp(y0 + (next() - 0.5) * 0.12 + k * 0.015, half)
      line.push(pr(x, y, 0))
    }
    const width = 0.8 + next() * 2
    return (
      <Stroke
        key={i}
        d={smooth(line, false)}
        stroke={BAR.vein}
        width={width}
        opacity={Number((0.35 + next() * 0.4).toFixed(2))}
      />
    )
  })
  const farEdge = [...corners.slice(2), corners[0] ?? [0, 0]]
    .map(([x, y]) => xy(pr(x, y, 0)))
    .join("L")
  return (
    <>
      <Fill d={rough(top(-0.035), 1, seed, true, 200)} fill="#a8a098" />
      <Fill d={rough(top(0), 1, seed + 1, true, 200)} fill={BAR.marble} />
      {veins}
      <Fill d={rough(top(0), 1, seed + 2, true, 200)} fill="#d8a070" opacity={0.12} />
      <Stroke d={`M${farEdge}`} stroke={BAR.glow2} width={2.4} opacity={0.5} />
    </>
  )
}
