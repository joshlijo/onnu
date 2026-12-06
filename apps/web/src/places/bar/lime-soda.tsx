import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, rng, rough, wob } from "../draw/paths"
import { ell, ring, scaleAt, xy, type Projector } from "./camera"
import { Cyl, Disc, TableShadow } from "./table-pieces"

// bar-four.js highball3 'soda': a tall glass of fresh lime soda with ice, a striped straw, mint
// and a wheel of lime on the rim.

type At = { pr: Projector; X: number; Y: number; seed: number }
const R = 0.03
const H = 0.13
const SODA = "#e6eec0"
const BUBBLES = 10
const ICE = 3

function Lime({ x, y, s, seed }: { x: number; y: number; s: number; seed: number }): ReactNode {
  const spokes =
    path`M0 0L${f(-s * 0.7)} 0M0 0L${f(s * 0.35)} ${f(-s * 0.6)}M0 0L${f(s * 0.35)} ${f(s * 0.6)}` +
    path`M0 0L${f(-s * 0.35)} ${f(-s * 0.6)}M0 0L${f(-s * 0.35)} ${f(s * 0.6)}M0 0L${f(s * 0.7)} 0`
  return (
    <g transform={`translate(${String(f(x))},${String(f(y))})`}>
      <Fill d={blob(0, 0, s, s * 0.95, s * 0.06, seed, 14)} fill="#6aa83a" />
      <Fill d={blob(0, 0, s * 0.82, s * 0.78, s * 0.05, seed + 1, 14)} fill="#dcec9a" />
      <Stroke d={spokes} stroke="#b8d070" width={1.2} />
    </g>
  )
}

export function LimeSoda({ pr, X, Y, seed }: At): ReactNode {
  const next = rng(seed)
  const k = scaleAt(pr, X, Y)
  const a = ell(pr, X, Y, 0.01, R)
  const b = ell(pr, X, Y, H * 0.8, R)
  const rimY = ell(pr, X, Y, H - 0.005, R).cy
  const bubbles = Array.from({ length: BUBBLES }, (_, i) => {
    const e = ell(pr, X, Y, 0.02 + next() * H * 0.7, R * 0.6)
    const cx = e.cx + (next() - 0.5) * e.rx * 1.6
    return (
      <circle key={i} cx={f(cx)} cy={f(e.cy)} r={f(1 + next() * 1.4)} fill="#ffffff" opacity=".7" />
    )
  })
  const ice = Array.from({ length: ICE }, (_, i) => {
    const p = pr(X + (i - 1) * 0.012, Y + (i % 2) * 0.008, H * 0.84)
    const s = k * 0.011
    const cube = rough(
      [
        [p[0] - s, p[1] - s * 0.6],
        [p[0] + s, p[1] - s * 0.7],
        [p[0] + s * 0.9, p[1] + s * 0.5],
        [p[0] - s * 0.9, p[1] + s * 0.6],
      ],
      s * 0.1,
      seed + 10 + i,
      true,
      200
    )
    return <Fill key={i} d={cube} fill="#f4f2ee" opacity={0.7} />
  })
  const straw = `M${xy(pr(X + 0.008, Y, H * 0.84))}L${xy(pr(X + 0.03, Y + 0.01, H + 0.07))}`
  const mint = pr(X - 0.01, Y + 0.005, H * 0.86)
  const leaf = k * 0.009
  const lime = pr(X + R * 0.8, Y - R * 0.5, H)
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={R * 1.1} seed={seed} opacity={0.24} />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={R}
        r1={R * 1.08}
        z0={0}
        z1={H}
        fill="#f0e8dc"
        seed={seed + 1}
        opacity={0.35}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={R * 0.94}
        r1={R * 1.02}
        z0={0.008}
        z1={H * 0.82}
        fill={SODA}
        seed={seed + 2}
        opacity={0.85}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={R * 0.94}
        r1={R * 0.96}
        z0={0.008}
        z1={0.02}
        fill="#ffffff"
        seed={seed + 3}
        opacity={0.25}
      />
      <Stroke
        d={path`M${f(a.cx + a.rx * 0.45)} ${f(a.cy)}L${f(b.cx + b.rx * 0.5)} ${f(b.cy)}`}
        stroke="#c8d890"
        width={a.rx * 0.3}
        opacity={0.6}
      />
      <Stroke
        d={path`M${f(a.cx - a.rx * 0.6)} ${f(a.cy)}L${f(b.cx - b.rx * 0.65)} ${f(rimY)}`}
        stroke="#ffffff"
        width={a.rx * 0.16}
        opacity={0.7}
      />
      {bubbles}
      <Disc pr={pr} X={X} Y={Y} Z={H * 0.82} r={R} fill="#f2f6d8" seed={seed + 4} />
      {ice}
      <Stroke d={straw} stroke="#e8e2d8" width={k * 0.006} />
      <Stroke
        d={straw}
        stroke="#3a9a5a"
        width={k * 0.006}
        dash={`${String(f(k * 0.01))} ${String(f(k * 0.01))}`}
      />
      <Fill d={blob(mint[0], mint[1], leaf, leaf * 0.6, leaf * 0.1, seed + 20)} fill="#3a8a2a" />
      <Fill
        d={blob(
          mint[0] + leaf * 0.9,
          mint[1] - leaf * 0.4,
          leaf * 0.8,
          leaf * 0.5,
          leaf * 0.1,
          seed + 21
        )}
        fill="#4aa03a"
      />
      <Lime x={lime[0]} y={lime[1]} s={k * 0.022} seed={seed + 30} />
      <Stroke
        d={wob(ring(pr, X, Y, H, R * 1.08), 0.4, seed + 5)}
        stroke="#ffffff"
        width={1.8}
        opacity={0.7}
      />
    </>
  )
}
