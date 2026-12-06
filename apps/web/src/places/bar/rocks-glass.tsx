import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, rough, wob } from "../draw/paths"
import { ell, ring, scaleAt, xy, type Projector } from "./camera"
import { Cyl, Disc, TableShadow } from "./table-pieces"

// D134 (bar-ground-four.js rocks3, Joshua's pick B without the lime): rum and cola in a short,
// wide, eight-sided rocks glass with a thick base and rim, a little over half full, three cubes
// of ice. Sizes in metres.

type At = { pr: Projector; X: number; Y: number; seed: number }
const R = 0.046
const H = 0.075
const BASE = 0.017
const FULL = 0.55
const TOP = BASE + (H - BASE) * FULL
const ICE = [
  [-0.012, 0.006, 0],
  [0.014, -0.004, 0.004],
  [0, 0.016, 0.009],
] as const
// The facet edges on the side facing us, in degrees round the glass.
const FACETS = [-157.5, -112.5, -67.5, -22.5] as const

export function RocksGlass({ pr, X, Y, seed }: At): ReactNode {
  const k = scaleAt(pr, X, Y)
  const middle = ell(pr, X, Y, (BASE + TOP) / 2, R * 0.8)
  const ice = ICE.map(([dx, dy, dz], i) => {
    const [cx, cy] = pr(X + dx, Y + dy, TOP + dz)
    const q = k * 0.011
    const cube = rough(
      [
        [cx - q, cy - q * 0.7],
        [cx + q, cy - q * 0.8],
        [cx + q * 1.05, cy + q * 0.6],
        [cx - q * 0.95, cy + q * 0.7],
      ],
      q * 0.12,
      seed + 20 + i,
      true,
      200
    )
    return (
      <g key={i}>
        <Fill d={cube} fill="#f2f6f6" opacity={0.8} />
        <Stroke
          d={path`M${f(cx - q * 0.6)} ${f(cy - q * 0.4)}L${f(cx + q * 0.3)} ${f(cy - q * 0.5)}`}
          stroke="#ffffff"
          width={q * 0.25}
          opacity={0.9}
        />
      </g>
    )
  })
  const facets = FACETS.map((d) => {
    const a = (d * Math.PI) / 180
    const foot = pr(X + Math.cos(a) * R, Y + Math.sin(a) * R, 0.004)
    const lip = pr(X + Math.cos(a) * R * 1.04, Y + Math.sin(a) * R * 1.04, H)
    return (
      <Stroke
        key={d}
        d={`M${xy(foot)}L${xy(lip)}`}
        stroke="#ffffff"
        width={k * 0.0035}
        opacity={0.45}
      />
    )
  })
  const low = ell(pr, X, Y, 0.006, R)
  const high = ell(pr, X, Y, H - 0.006, R)
  const glint = path`M${f(low.cx - low.rx * 0.72)} ${f(low.cy + low.ry * 0.6)}L${f(high.cx - high.rx * 0.74)} ${f(high.cy + high.ry * 0.6)}`
  return (
    <>
      <TableShadow pr={pr} X={X} Y={Y} r={R * 1.1} seed={seed} opacity={0.26} />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={R}
        r1={R * 1.04}
        z0={0}
        z1={H}
        fill="#f0e8dc"
        seed={seed + 1}
        opacity={0.3}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={R * 0.96}
        r1={R * 0.97}
        z0={0}
        z1={BASE}
        fill="#eef4f2"
        seed={seed + 2}
        opacity={0.6}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={R * 0.86}
        r1={R * 0.88}
        z0={BASE}
        z1={TOP}
        fill="#c0662a"
        seed={seed + 3}
      />
      <Cyl
        pr={pr}
        X={X}
        Y={Y}
        r0={R * 0.86}
        r1={R * 0.87}
        z0={BASE}
        z1={BASE + 0.008}
        fill="#8a3e16"
        seed={seed + 4}
        opacity={0.45}
      />
      <Disc pr={pr} X={X} Y={Y} Z={TOP} r={R * 0.88} fill="#e0954e" seed={seed + 5} />
      <Fill
        d={blob(
          middle.cx + middle.rx * 0.35,
          middle.cy + middle.ry * 0.4,
          middle.rx * 0.35,
          (TOP - BASE) * k * 0.45,
          0.3,
          seed + 8
        )}
        fill="#f0a860"
        opacity={0.5}
      />
      {ice}
      {facets}
      <Stroke d={glint} stroke="#ffffff" width={k * 0.007} opacity={0.55} />
      <Stroke
        d={wob(ring(pr, X, Y, H, R * 1.04), 0.3, seed + 6)}
        stroke="#ffffff"
        width={k * 0.007}
        opacity={0.75}
      />
      <Stroke
        d={wob(ring(pr, X, Y, H, R * 0.9), 0.3, seed + 7)}
        stroke="#ffffff"
        width={k * 0.003}
        opacity={0.4}
      />
    </>
  )
}
