import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, rng, wob, type Point } from "../draw/paths"
import { scaleAt, type Projector } from "./camera"
import { SteelPlate } from "./table-pieces"

// bar-four.js papadCrumbs3: the papad plate late at night, a few shards and crumbs of the topping.

type At = { pr: Projector; X: number; Y: number; seed: number }
const SHARDS = 5
const CRUMBS = 30
const CRUMB_COLOURS = ["#f4e4ee", "#d8321e", "#3a8a2a", "#f0b42a"] as const

export function PapadCrumbs({ pr, X, Y, seed }: At): ReactNode {
  const next = rng(seed)
  const k = scaleAt(pr, X, Y)
  const around = (spread: number, Z: number): Point => {
    const a = next() * Math.PI * 2
    const d = next() * spread
    return pr(X + Math.cos(a) * d, Y + Math.sin(a) * d, Z)
  }
  const shards = Array.from({ length: SHARDS }, (_, i) => {
    const [x, y] = around(0.05, 0.01)
    const s = k * (0.012 + next() * 0.016)
    const outline: Point[] = [
      [x - s, y + s * 0.1],
      [x - s * 0.5, y - s * 0.45],
      [x + s * 0.2, y - s * 0.3],
      [x + s * 0.9, y - s * 0.5],
      [x + s * 0.6, y + s * 0.2],
      [x - s * 0.1, y + s * 0.35],
    ]
    return (
      <g key={i}>
        <Fill d={wob(outline, s * 0.06, seed + 10 + i)} fill="#efd398" />
        <Stroke
          d={path`M${f(x - s * 0.9)} ${f(y + s * 0.15)}L${f(x - s * 0.1)} ${f(y + s * 0.4)}L${f(x + s * 0.6)} ${f(y + s * 0.25)}`}
          stroke="#c99a58"
          width={1.4}
        />
        <ellipse
          cx={f(x)}
          cy={f(y)}
          rx={f(s * 0.2)}
          ry={f(s * 0.12)}
          fill="#fbeac4"
          stroke="#d6ae6a"
          strokeWidth=".8"
        />
      </g>
    )
  })
  const crumbs = Array.from({ length: CRUMBS }, (_, i) => {
    const [x, y] = around(0.07, 0.009)
    const s = k * 0.003
    return (
      <Fill
        key={i}
        d={blob(x, y, s, s * 0.7, 0.2, seed + 50 + i, 6)}
        fill={CRUMB_COLOURS[i % CRUMB_COLOURS.length] ?? CRUMB_COLOURS[0]}
      />
    )
  })
  return (
    <>
      <SteelPlate pr={pr} X={X} Y={Y} r={0.1} seed={seed} />
      {shards}
      {crumbs}
    </>
  )
}
