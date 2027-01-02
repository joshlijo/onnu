import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { f, marks, rng, type Point } from "../draw/paths"
import { useGradientId } from "../draw/gradient-id"
import { BAR } from "./palette"

// bar-parts.js octFloor: black-and-white octagon tiles in perspective, the bar's warm light
// spilling across the near end.

const FOCAL = 1400
const DIAMOND = 0.2
const SMALLEST_TILE = 13

export function OctFloor(props: {
  hy: number
  vx: number
  yTop: number
  h: number
  seed: number
}): ReactNode {
  const { hy, vx, yTop, h, seed } = props
  const fh = FOCAL * h
  const z0 = fh / (900 - hy)
  const z1 = fh / (yTop - hy)
  const next = rng(seed)
  const id = useGradientId()
  const pr = (X: number, Z: number): Point => [vx + (FOCAL * X) / Z, hy + fh / Z]
  const xMax = Math.ceil((1100 * z1) / FOCAL)
  let grout = ""
  for (let Z = Math.floor(z0); Z <= z1; Z++) {
    const y = hy + fh / Z
    if (y <= 900 && fh / Z - fh / (Z + 1) > 2.5) grout += `M0 ${String(f(y))}H1600`
  }
  for (let X = -xMax; X <= xMax; X++) {
    const a = pr(X, Math.max(z0, 1))
    const b = pr(X, z1)
    grout += `M${String(f(a[0]))} ${String(f(a[1]))}L${String(f(b[0]))} ${String(f(b[1]))}`
  }
  let dots = ""
  for (let Z = Math.ceil(z0); Z <= z1; Z++) {
    const size = FOCAL / Z
    if (size < SMALLEST_TILE) break
    const xm = Math.ceil((900 * Z) / FOCAL)
    for (let X = -xm; X <= xm; X++) {
      const p = [pr(X - DIAMOND, Z), pr(X, Z - DIAMOND), pr(X + DIAMOND, Z), pr(X, Z + DIAMOND)]
      const j = size * 0.03
      if ((p[0]?.[1] ?? 0) > 910 || (p[1]?.[1] ?? 0) < yTop - 2) continue
      dots +=
        "M" +
        p
          .map(
            (q) => `${String(f(q[0] + (next() - 0.5) * j))} ${String(f(q[1] + (next() - 0.5) * j))}`
          )
          .join("L") +
        "Z"
    }
  }
  return (
    <>
      <rect x="0" y={yTop} width="1600" height={900 - yTop} fill={BAR.tile} />
      <Stroke d={grout} stroke={BAR.grout} width={1.4} opacity={0.8} />
      <Fill d={dots} fill={BAR.tileDk} />
      <Stroke
        d={marks(0, yTop + 20, 1600, 900 - yTop, 70, seed + 5, 40, 0, 0.08)}
        stroke="#ffffff"
        width={3}
        opacity={0.25}
      />
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a5a3a" stopOpacity=".75" />
        <stop offset="1" stopColor="#8a5a3a" stopOpacity="0" />
      </linearGradient>
      <rect x="0" y={yTop} width="1600" height={f((900 - yTop) * 0.45)} fill={`url(#${id})`} />
    </>
  )
}
