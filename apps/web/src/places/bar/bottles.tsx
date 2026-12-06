import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, rough, type Point } from "../draw/paths"
import { ell, type Projector } from "./camera"
import { BAR } from "./palette"
import { Cyl, Disc, TableShadow } from "./table-pieces"

// bar-four.js rumBottle3 and colaBottle3: the night's squat dimpled rum bottle with a cream label
// that carries no words (D123), and a cola in its ridged glass bottle.

type At = { pr: Projector; X: number; Y: number; seed: number }
const RUM = "#2a140a"
const RUM_R = 0.046
const DIMPLE_ROWS = 4
const DIMPLES = 5

export function RumBottle({ pr, X, Y, seed }: At): ReactNode {
  const r = RUM_R
  const dimples = Array.from({ length: DIMPLE_ROWS * DIMPLES }, (_, n) => {
    const k = Math.floor(n / DIMPLES)
    const i = n % DIMPLES
    const e = ell(pr, X, Y, 0.015 + k * 0.022, r)
    const d = blob(
      e.cx + (i - 2) * e.rx * 0.38,
      e.cy + e.ry * 0.85,
      e.rx * 0.1,
      e.rx * 0.13,
      0.3,
      seed + 20 + k * 5 + i
    )
    return <Fill key={n} d={d} fill="#6a3a1c" opacity={0.6} />
  })
  const a = ell(pr, X, Y, 0.03, r)
  const b = ell(pr, X, Y, 0.075, r)
  const label = (w: number, inset: number): Point[] => [
    [a.cx - a.rx * w, a.cy + a.ry - inset],
    [a.cx + a.rx * w, a.cy + a.ry - inset],
    [b.cx + b.rx * w, b.cy + b.ry + inset],
    [b.cx - b.rx * w, b.cy + b.ry + inset],
  ]
  const glintX = f(a.cx - a.rx * 0.75)
  const glintFrom = f(ell(pr, X, Y, 0.01, r).cy + a.ry)
  const glintTo = f(ell(pr, X, Y, 0.095, r).cy + a.ry)
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={0.05} seed={seed} opacity={0.3} />
      <Cyl pr={pr} X={X} Y={Y} r0={r} r1={r} z0={0} z1={0.1} fill={RUM} seed={seed + 1} />
      <Cyl pr={pr} X={X} Y={Y} r0={r} r1={0.017} z0={0.1} z1={0.135} fill={RUM} seed={seed + 2} />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.016}
        r1={0.016}
        z0={0.135}
        z1={0.165}
        fill={RUM}
        seed={seed + 3}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.018}
        r1={0.018}
        z0={0.165}
        z1={0.19}
        fill="#e8dcc0"
        seed={seed + 4}
      />
      <Disc pr={pr} X={X} Y={Y} Z={0.19} r={0.018} fill="#f4ecd8" seed={seed + 5} />
      {dimples}
      <Fill d={rough(label(0.5, 0), 1, seed + 7, true, 200)} fill="#e6d6b0" />
      <Stroke d={rough(label(0.42, 3), 0.6, seed + 8, true, 200)} stroke="#8a2a1a" width={1.4} />
      <Stroke
        d={path`M${glintX} ${glintFrom}L${glintX} ${glintTo}`}
        stroke={BAR.glow2}
        width={a.rx * 0.1}
        opacity={0.5}
      />
    </>
  )
}

const COLA = "#3a1a10"

export function ColaBottle({ pr, X, Y, seed }: At): ReactNode {
  const a = ell(pr, X, Y, 0.01, 0.026)
  const top = ell(pr, X, Y, 0.15, 0.026).cy
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={0.03} seed={seed} opacity={0.28} />
      <Cyl pr={pr} X={X} Y={Y} r0={0.026} r1={0.024} z0={0} z1={0.06} fill={COLA} seed={seed + 1} />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.024}
        r1={0.027}
        z0={0.06}
        z1={0.11}
        fill={COLA}
        seed={seed + 2}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.027}
        r1={0.012}
        z0={0.11}
        z1={0.16}
        fill="#4a2a1a"
        seed={seed + 3}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.012}
        r1={0.012}
        z0={0.16}
        z1={0.2}
        fill="#7a9a8a"
        seed={seed + 4}
        opacity={0.7}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.013}
        r1={0.013}
        z0={0.2}
        z1={0.21}
        fill="#d02a20"
        seed={seed + 5}
      />
      <Disc pr={pr} X={X} Y={Y} Z={0.21} r={0.013} fill="#e84a3a" seed={seed + 6} />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.0255}
        r1={0.0255}
        z0={0.07}
        z1={0.095}
        fill="#c8281e"
        seed={seed + 7}
      />
      <Stroke
        d={path`M${f(a.cx - a.rx * 0.55)} ${f(a.cy)}L${f(a.cx - a.rx * 0.6)} ${f(top)}`}
        stroke="#ffffff"
        width={a.rx * 0.14}
        opacity={0.5}
      />
    </>
  )
}
