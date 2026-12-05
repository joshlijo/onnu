import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, smooth, wob, type Point } from "../draw/paths"
import { ell, ring, type Projector } from "./camera"
import { BAR } from "./palette"
import { Cyl, Dew, Disc, TableShadow } from "./table-pieces"

// bar-seat.js: our two beer mugs, touching.

type At = { pr: Projector; X: number; Y: number; seed: number }
export const BEER = "#e3982a"
export const DARK = "#1e1a1c"
export const HEAD = "#f8efd8"

const MUG_R = 0.042
const MUG_H = 0.14
const HANDLE = [
  [0, 0.03],
  [0.035, 0.05],
  [0.04, 0.1],
  [0, 0.12],
] as const

/** A beer mug, its handle on `side`. */
export function Mug({ pr, X, Y, seed, side = -1 }: At & { side?: 1 | -1 }): ReactNode {
  const r = MUG_R
  const h = MUG_H
  const handle: Point[] = HANDLE.map(([o, z]) => pr(X + side * (r + o), Y, z))
  const L = ell(pr, X, Y, h * 0.5, r)
  const foot = ell(pr, X, Y, 0.02, r).cy
  const lip = ell(pr, X, Y, h - 0.01, r).cy
  const topY = ell(pr, X, Y, h, r).cy
  const bubbles = [0, 1, 2].flatMap((k) =>
    [0, 1, 2].map((i) => {
      const e = ell(pr, X, Y, 0.035 + k * 0.035, r)
      return (
        <Fill
          key={`${String(k)}${String(i)}`}
          d={blob(
            e.cx + (i - 1) * e.rx * 0.5,
            e.cy + e.ry,
            e.rx * 0.13,
            e.rx * 0.2,
            0.4,
            seed + 10 + k * 3 + i
          )}
          fill="#fff2c8"
          opacity={0.22}
        />
      )
    })
  )
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={r * 1.1} seed={seed} />
      <Stroke d={smooth(handle, false)} stroke="#e8d8b8" width={13} opacity={0.85} />
      <Stroke d={smooth(handle, false)} stroke="#ffffff" width={3} opacity={0.7} />
      <Cyl pr={pr} X={X} Y={Y} r0={r} r1={r * 1.06} z0={0} z1={h} fill={BEER} seed={seed + 1} />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={r}
        r1={r * 1.02}
        z0={0}
        z1={0.018}
        fill="#b8701a"
        seed={seed + 2}
        opacity={0.45}
      />
      <Stroke
        d={path`M${f(L.cx - L.rx * 0.62)} ${f(foot)}L${f(L.cx - L.rx * 0.66)} ${f(lip)}`}
        stroke={BAR.glow2}
        width={L.rx * 0.18}
        opacity={0.65}
      />
      <Stroke
        d={path`M${f(L.cx + L.rx * 0.55)} ${f(foot)}L${f(L.cx + L.rx * 0.6)} ${f(lip)}`}
        stroke="#b86a14"
        width={L.rx * 0.22}
        opacity={0.5}
      />
      {bubbles}
      <Dew
        x={L.cx - L.rx * 0.8}
        y={topY}
        w={L.rx * 1.6}
        h={ell(pr, X, Y, 0, r).cy - topY}
        count={22}
        seed={seed + 20}
      />
      <Disc pr={pr} X={X} Y={Y} Z={h} r={r * 1.06} fill={HEAD} seed={seed + 3} />
      <Fill
        d={wob(ring(pr, X + 0.004, Y + 0.004, h + 0.012, r * 0.8), 0.6, seed + 4)}
        fill="#fffaf0"
      />
      <Stroke
        d={wob(ring(pr, X, Y, h, r * 1.06), 0.4, seed + 5)}
        stroke="#ffffff"
        width={1.6}
        opacity={0.7}
      />
    </>
  )
}
