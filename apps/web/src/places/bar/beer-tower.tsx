import type { ReactNode } from "react"
import { path, Stroke } from "../draw/paint"
import { f, rng } from "../draw/paths"
import { ell, type Projector } from "./camera"
import { BAR } from "./palette"
import { BEER, DARK, HEAD } from "./drinks"
import { Cyl, Disc, TableShadow } from "./table-pieces"

// bar-seat.js tower3: the beer tower, a tall glass column of beer with its tap.

type At = { pr: Projector; X: number; Y: number; seed: number }

/** The beer tower: a tall glass column of beer with its tap. */
export function BeerTower({ pr, X, Y, seed, h = 0.34 }: At & { h?: number }): ReactNode {
  const a = ell(pr, X, Y, 0.04, 0.042)
  const b = ell(pr, X, Y, h * 0.82, 0.042)
  const bubbles = Array.from({ length: 14 }, (_, k) => {
    const e = ell(pr, X, Y, 0.06 + (k * (h * 0.75)) / 14, 0.042)
    const q = rng(seed + k)
    return (
      <circle
        key={k}
        cx={f(e.cx + (q() - 0.5) * e.rx * 1.4)}
        cy={f(e.cy + e.ry * 0.5)}
        r={f(1.2 + q() * 1.6)}
        fill="#fff4d0"
        opacity=".7"
      />
    )
  })
  const rim = ell(pr, X, Y, h, 0.046)
  const t0 = pr(X, Y - 0.06, 0.05)
  const t1 = pr(X, Y - 0.1, 0.05)
  const t2 = pr(X, Y - 0.1, 0.11)
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={0.1} seed={seed} opacity={0.3} />
      <Cyl pr={pr} X={X} Y={Y} r0={0.085} r1={0.085} z0={0} z1={0.03} fill={DARK} seed={seed + 1} />
      <Disc pr={pr} X={X} Y={Y} Z={0.03} r={0.085} fill="#2e2a2c" seed={seed + 2} />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.046}
        r1={0.046}
        z0={0.03}
        z1={h}
        fill="#f0e6d0"
        seed={seed + 3}
        opacity={0.45}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.042}
        r1={0.042}
        z0={0.032}
        z1={h * 0.84}
        fill={BEER}
        seed={seed + 4}
      />
      <Stroke
        d={path`M${f(a.cx)} ${f(a.cy)}L${f(b.cx)} ${f(b.cy)}`}
        stroke="#f6dca0"
        width={a.rx * 0.32}
        opacity={0.7}
      />
      <Stroke
        d={path`M${f(a.cx - a.rx * 0.6)} ${f(a.cy)}L${f(b.cx - b.rx * 0.6)} ${f(b.cy)}`}
        stroke={BAR.glow2}
        width={a.rx * 0.14}
        opacity={0.7}
      />
      {bubbles}
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.043}
        r1={0.043}
        z0={h * 0.84}
        z1={h * 0.9}
        fill={HEAD}
        seed={seed + 5}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={0.05}
        r1={0.05}
        z0={h}
        z1={h + 0.03}
        fill={DARK}
        seed={seed + 6}
      />
      <Disc pr={pr} X={X} Y={Y} Z={h + 0.03} r={0.05} fill="#3a3436" seed={seed + 7} />
      <Stroke
        d={path`M${f(rim.cx - rim.rx)} ${f(rim.cy)}V${f(ell(pr, X, Y, 0.03, 0.046).cy)}`}
        stroke="#ffffff"
        width={2}
        opacity={0.5}
      />
      <Stroke
        d={path`M${f(t0[0])} ${f(t0[1])}L${f(t1[0])} ${f(t1[1])}`}
        stroke="#c8ccd0"
        width={7}
      />
      <Stroke
        d={path`M${f(t1[0])} ${f(t1[1])}L${f(t1[0])} ${f(t1[1] + 10)}`}
        stroke="#c8ccd0"
        width={5}
      />
      <Stroke d={path`M${f(t1[0])} ${f(t1[1])}L${f(t2[0])} ${f(t2[1])}`} stroke={DARK} width={6} />
    </>
  )
}
