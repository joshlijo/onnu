import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, f, marks, rng, wob, type Point } from "../draw/paths"
import { scaleAt, type Projector } from "./camera"
import { ChilliPowder, mound, MOUND_R, Sev, Topping, type ToppingKind } from "./papad-toppings"
import { SteelPlate } from "./table-pieces"

// bar-food2.js papad3: a blistered masala papad heaped with onion, tomato and coriander, sev and
// chilli powder on top.

const PAPAD_R = 0.12
type Bit = [ToppingKind, number, number, number]

export function Papad({
  pr,
  X,
  Y,
  seed,
}: {
  pr: Projector
  X: number
  Y: number
  seed: number
}): ReactNode {
  const next = rng(seed)
  const phase = next() * 6
  const edge = (z: number, k = 1): Point[] =>
    Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2
      const r =
        PAPAD_R * k * (1 + 0.045 * Math.sin(3 * a + phase) + 0.025 * Math.sin(7 * a + phase * 2))
      return pr(X + Math.cos(a) * r, Y + Math.sin(a) * r, z)
    })
  const s = scaleAt(pr, X, Y)
  const blisters = Array.from({ length: 110 }, (_, i) => {
    const a = next() * Math.PI * 2
    const d = Math.sqrt(next()) * 0.112
    const p = pr(X + Math.cos(a) * d, Y + Math.sin(a) * d, 0.012)
    if (next() < 0.55) {
      return (
        <ellipse
          key={i}
          cx={f(p[0])}
          cy={f(p[1])}
          rx={f(s * (0.0025 + next() * 0.004))}
          ry={f(s * (0.0018 + next() * 0.0025))}
          fill="#fbeac4"
          stroke="#d6ae6a"
          strokeWidth=".9"
        />
      )
    }
    const shape = blob(
      p[0],
      p[1],
      s * (0.002 + next() * 0.004),
      s * (0.0015 + next() * 0.0025),
      0.3,
      seed + 10 + i,
      7
    )
    return (
      <Fill key={i} d={shape} fill="#c08a44" opacity={Number((0.45 + next() * 0.35).toFixed(2))} />
    )
  })
  const cracks = marks(
    pr(X - 0.1, Y, 0.012)[0],
    pr(X, Y + 0.1, 0.012)[1],
    s * 0.2,
    s * 0.14,
    5,
    seed + 5,
    s * 0.025,
    0.4,
    2
  )
  const heap = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2
    const r = MOUND_R * (0.85 + next() * 0.25)
    return pr(X + Math.cos(a) * r, Y + Math.sin(a) * r, 0.014)
  })
  const bits: Bit[] = []
  const kinds = [
    ...Array<ToppingKind>(160).fill("onion"),
    ...Array<ToppingKind>(110).fill("tomato"),
    ...Array<ToppingKind>(70).fill("cori"),
  ]
  for (const kind of kinds) {
    const a = next() * Math.PI * 2
    const d = Math.pow(next(), 0.8) * MOUND_R
    bits.push([kind, X + Math.cos(a) * d, Y + Math.sin(a) * d, mound(d)])
  }
  bits.sort((a, b) => b[2] - a[2])
  const toppings = bits.map(([kind, x, y, z], i) => {
    const w = s * (kind === "cori" ? 0.0036 : 0.0054) * (0.8 + next() * 0.5)
    const p = pr(x, y, z)
    return <Topping key={i} kind={kind} p={p} w={w} seed={seed} index={i} />
  })
  return (
    <>
      <SteelPlate pr={pr} X={X} Y={Y} r={0.1} seed={seed} />
      <Fill d={wob(edge(0, 1.02), 0.8, seed + 1)} fill="#2a1a2a" opacity={0.18} />
      <Fill d={wob(edge(0.008), 0.6, seed + 2)} fill="#c99a58" />
      <Fill d={wob(edge(0.012), 0.6, seed + 3)} fill="#f2d69c" />
      <Stroke d={wob(edge(0.012, 0.985), 0.5, seed + 4)} stroke="#fff0c8" width={2} opacity={0.7} />
      {blisters}
      <Stroke d={cracks} stroke="#c08a44" width={1.2} opacity={0.5} />
      <Fill d={wob(heap, 2, seed + 6)} fill="#e8a27c" opacity={0.55} />
      {toppings}
      <Sev pr={pr} X={X} Y={Y} s={s} next={next} />
      <ChilliPowder pr={pr} X={X} Y={Y} s={s} next={next} />
    </>
  )
}
