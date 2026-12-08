import type { ReactNode } from "react"
import { Fill, Stroke, seconds } from "../draw/paint"
import { blob, pts, rng, smooth, wob } from "../draw/paths"
import type { TeaPalette } from "./palettes"

// The ridges' own parts: the rolling mist, the rows of tea and the bushes (p2.js, tea-hills-tall-four.js).

const DEEP_ROLL_SECONDS = 20
const LIGHT_ROLL_SECONDS = 30
const ROLL_STAGGER_SECONDS = 5
const ROLL_OFFSET_SECONDS = 6

/** One band of lumpy mist that rolls to and fro, so its drifting shows (p2.js mistBand). */
export function MistBand(props: {
  by: number
  index: number
  p: TeaPalette
  deep: boolean
  from: number
  until: number
  puff: { gap: number; spread: number; wide: number; wideSpread: number }
}): ReactNode {
  const { by, index: i, p, deep, from, until, puff } = props
  const next = rng(300 + i)
  const bottom = by + (deep ? 150 : 96)
  const puffs: ReactNode[] = []
  for (let x = from; x < until; x += puff.gap + next() * puff.spread) {
    const rise = next() * (deep ? 24 : 12)
    const rx = puff.wide + next() * puff.wideSpread
    const ry = (deep ? 26 : 16) + next() * 14
    puffs.push(
      <Fill
        key={x}
        d={blob(x, by + 40 - rise, rx, ry, 4, 320 + i * 50 + Math.floor(x), 12)}
        fill={p.mist}
      />
    )
  }
  return (
    <g
      className="tea-roll"
      data-mover="mist"
      style={{
        animationDuration: seconds(
          (deep ? DEEP_ROLL_SECONDS : LIGHT_ROLL_SECONDS) + i * ROLL_STAGGER_SECONDS
        ),
        animationDelay: seconds(-i * ROLL_OFFSET_SECONDS),
      }}
    >
      <g opacity={p.mistOpacity}>
        <Fill
          d={wob(
            pts([from, by + 44, until, by + 40, until, bottom, from, bottom + (deep ? 6 : 4)]),
            6,
            310 + i
          )}
          fill={p.mist}
        />
        {puffs}
      </g>
    </g>
  )
}

/** Rows of tea following a ridge's curve, `k` below it (p2.js gLayerRows, tall's teaRows). */
export function RidgeRows(props: {
  ridge: (x: number) => number
  seed: number
  from: number
  to: number
  step: number
  xs: readonly number[]
  stroke: string
  width: number
  opacity: number
  jitter: number
}): ReactNode {
  const { ridge, seed, from, to, step, xs, stroke, width, opacity, jitter } = props
  const next = rng(seed)
  const rows: ReactNode[] = []
  for (let k = from; k <= to; k += step) {
    const row = xs.map((x): [number, number] => [x, ridge(x) + k + (next() - 0.5) * jitter])
    rows.push(
      <Stroke key={k} d={smooth(row, false)} stroke={stroke} width={width} opacity={opacity} />
    )
  }
  return rows
}

/** Little tea bushes and trees dotted along a ridge (p2.js, tea-hills-tall-four.js teaTrees). */
export function RidgeTrees(props: {
  ridge: (x: number) => number
  index: number
  p: TeaPalette
  from: number
  until: number
  gap: number
  gapSpread: number
  size: number
  sizeSpread: number
  sizePerRidge: number
  jitter: number
  opacity: number
}): ReactNode {
  const { ridge, index: i, p, from, until, gap, gapSpread, size, sizeSpread } = props
  const next = rng(40 + i)
  const trees: ReactNode[] = []
  for (let x = from; x < until; x += gap + next() * gapSpread) {
    if (next() < 0.3) continue
    const k = size + next() * sizeSpread + i * props.sizePerRidge
    trees.push(
      <Fill
        key={x}
        d={blob(x, ridge(x) - k * 0.5, k, k * 0.85, props.jitter, x + i, 10)}
        fill={p.tree}
        opacity={props.opacity + i * 0.1}
      />
    )
  }
  return trees
}
