import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, f, marks, rng, rough, type Point } from "../draw/paths"
import { scaleAt, type Projector } from "./camera"
import { CurryLeaf, Lemon, OnionRings, SlitChilli } from "./garnish"
import { Disc, SteelPlate } from "./table-pieces"

// bar-food2.js chicken65: deep red fried pieces on a steel plate, with the garnish.

type At = { pr: Projector; X: number; Y: number; seed: number }

function Piece({ x, y, w, seed }: { x: number; y: number; w: number; seed: number }): ReactNode {
  const next = rng(seed)
  const outline = Array.from({ length: 11 }, (_, k): Point => {
    const a = (k / 11) * Math.PI * 2 + next() * 0.3
    const r = w * (0.55 + next() * 0.7)
    return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.74]
  })
  const inset = (sx: number, dx: number, sy: number, dy: number): Point[] =>
    outline.map(([px, py]) => [x + (px - x) * sx - w * dx, y + (py - y) * sy - w * dy])
  const crumbs = Array.from({ length: 9 }, (_, i) => (
    <circle
      key={i}
      cx={f(x + (next() - 0.5) * w * 1.2)}
      cy={f(y + (next() - 0.6) * w * 0.8)}
      r={f(w * (0.05 + next() * 0.05))}
      fill={i % 2 ? "#f6a464" : "#4a1006"}
      opacity=".85"
    />
  ))
  return (
    <>
      <Fill d={rough(outline, w * 0.06, seed, true, 400)} fill="#6a1608" />
      <Fill d={rough(inset(0.88, 0.07, 0.84, 0.1), w * 0.06, seed + 1, true, 400)} fill="#c43e1a" />
      <Fill
        d={rough(inset(0.5, 0.25, 0.45, 0.28), w * 0.08, seed + 2, true, 400)}
        fill="#ea7036"
        opacity={0.9}
      />
      <Stroke
        d={marks(x - w * 0.7, y - w * 0.4, w * 1.3, w * 0.8, 4, seed + 4, w * 0.45, 0.3, 2)}
        stroke="#6a1608"
        width={Math.max(0.8, w * 0.09)}
        opacity={0.7}
      />
      {crumbs}
      <Fill
        d={blob(x - w * 0.35, y - w * 0.38, w * 0.18, w * 0.08, 0.2, seed + 3)}
        fill="#ffe6cc"
        opacity={0.75}
      />
    </>
  )
}

const PLATE_R = 0.064
type Bit = [number, number, number]

/** A steel plate of chicken 65; at night only `amount` of it is left (bar-four.js, 0.55). */
export function Chicken65({ pr, X, Y, seed, amount = 1 }: At & { amount?: number }): ReactNode {
  const next = rng(seed)
  const R = PLATE_R
  const pieces: Bit[] = []
  // A plate that has been eaten from keeps its pieces nearer the middle.
  const spread = amount < 1 ? 0.8 : 1
  for (let i = 0; i < 30 * amount; i++) {
    const a = next() * Math.PI * 2
    const d = Math.sqrt(next()) * R * spread
    pieces.push([X + Math.cos(a) * d, Y + Math.sin(a) * d, Math.pow(1 - d / R, 0.9) * 0.012])
  }
  for (let i = 0; i < 34 * amount * amount; i++) {
    const a = next() * Math.PI * 2
    const d = Math.pow(next(), 0.8) * R * 0.75
    pieces.push([
      X + Math.cos(a) * d,
      Y + Math.sin(a) * d,
      0.012 + Math.pow(1 - d / (R * 0.75), 0.9) * 0.035,
    ])
  }
  pieces.sort((a, b) => b[1] - b[2] * 0.6 - (a[1] - a[2] * 0.6))
  const fried = pieces.map(([x, y, z], i) => {
    const s = scaleAt(pr, x, y)
    const p = pr(x, y, 0.012 + z)
    return (
      <Piece key={i} x={p[0]} y={p[1]} w={s * (0.011 + next() * 0.011)} seed={seed + 10 + i * 5} />
    )
  })
  const leaves = Array.from({ length: Math.ceil(11 * amount) }, (_, i) => {
    const a = next() * Math.PI * 2
    const d = Math.pow(next(), 0.7) * R * 0.9
    const p = pr(X + Math.cos(a) * d, Y + Math.sin(a) * d, Math.pow(1 - d / R, 0.9) * 0.05 + 0.016)
    const L = scaleAt(pr, X, Y) * (0.01 + next() * 0.003)
    return <CurryLeaf key={i} x={p[0]} y={p[1]} L={L} angle={next() * 180} seed={seed + 200 + i} />
  })
  const chillies = Array.from({ length: 3 }, (_, i) => {
    const a = (i / 3) * Math.PI * 2 + 0.6
    const d = R * (0.35 + next() * 0.4)
    const p = pr(X + Math.cos(a) * d, Y + Math.sin(a) * d, Math.pow(1 - d / R, 0.9) * 0.05 + 0.018)
    return (
      <SlitChilli
        key={i}
        x={p[0]}
        y={p[1]}
        L={scaleAt(pr, X, Y) * 0.019}
        angle={next() * 160 - 80}
        seed={seed + 300 + i}
      />
    )
  })
  return (
    <>
      <SteelPlate pr={pr} X={X} Y={Y} r={0.11} seed={seed} />
      <Disc pr={pr} X={X} Y={Y} Z={0.008} r={0.078} fill="#a8300e" seed={seed + 1} opacity={0.35} />
      {fried}
      {leaves}
      {chillies}
      <OnionRings pr={pr} X={X + 0.07} Y={Y - 0.068} seed={seed + 150} />
      <Lemon pr={pr} X={X - 0.078} Y={Y - 0.06} seed={seed + 151} angle={8} />
      <Lemon pr={pr} X={X - 0.05} Y={Y - 0.083} seed={seed + 152} angle={-20} />
    </>
  )
}
