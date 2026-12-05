import { Fragment, type ReactNode } from "react"
import { blob, f, rng, rough, type Point } from "./paths"
import { Fill, Stroke, seconds } from "./paint"

// g.js and common.js scenery shared by several places.

/** g.js gTree: a round-crowned tree. */
export function Tree(props: {
  x: number
  y: number
  r: number
  trunk: string
  crown: string
  seed: number
}): ReactNode {
  const { x, y, r, trunk, crown, seed } = props
  return (
    <>
      <Stroke
        d={`M${String(x)} ${String(y)}V${String(y - r * 0.9)}`}
        stroke={trunk}
        width={r * 0.18}
      />
      <Fill d={blob(x, y - r * 1.2, r, r * 0.9, r * 0.08, seed, 16)} fill={crown} />
      <Fill
        d={blob(x - r * 0.35, y - r * 1.4, r * 0.55, r * 0.45, r * 0.05, seed + 1, 12)}
        fill={crown}
        opacity={0.7}
        transform="translate(0,-2)"
      />
    </>
  )
}

/** g.js gPalm: a coconut palm, eight fronds from a curved trunk. */
export function Palm(props: {
  x: number
  y: number
  h: number
  lean: number
  trunk: string
  leaf: string
  seed: number
  scale?: number
}): ReactNode {
  const { x, y, h, lean, trunk, leaf, seed, scale = 1 } = props
  const cx = x + lean
  const cy = y - h
  const next = rng(seed)
  const fronds: string[] = []
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI + (i / 7) * Math.PI
    const l = (110 + next() * 40) * scale
    fronds.push(
      `M${String(cx)} ${String(cy)}Q${String(f(cx + Math.cos(a) * l * 0.5))} ${String(f(cy + Math.sin(a) * l * 0.7 - 20 * scale))} ${String(f(cx + Math.cos(a) * l))} ${String(f(cy + Math.sin(a) * l * 0.55 + l * 0.35))}`
    )
  }
  return (
    <>
      <Stroke
        d={`M${String(x)} ${String(y)}Q${String(x + lean * 0.1)} ${String(y - h * 0.55)} ${String(cx)} ${String(cy)}`}
        stroke={trunk}
        width={14 * scale}
      />
      {fronds.map((d, i) => (
        <Stroke key={i} d={d} stroke={leaf} width={11 * scale} />
      ))}
    </>
  )
}

/** common.js stars: every third one twinkles. */
export function Stars(props: {
  count: number
  x: number
  y: number
  w: number
  h: number
  seed: number
  fill: string
  rMax?: number
}): ReactNode {
  const { count, x, y, w, h, seed, fill, rMax = 3.2 } = props
  const next = rng(seed)
  return Array.from({ length: count }, (_, i) => {
    const px = x + next() * w
    const py = y + next() * h
    const r = 1 + next() * rMax
    const twinkles = i % 3 === 0
    return (
      <circle
        key={i}
        className={twinkles ? "place-twinkle" : undefined}
        data-mover={twinkles ? "star" : undefined}
        style={{ animationDelay: seconds(`-${(next() * 3).toFixed(1)}`) }}
        cx={f(px)}
        cy={f(py)}
        r={f(r)}
        fill={fill}
      />
    )
  })
}

/** opt.js patternField: a staggered grid of small motifs for a tall scene's field. */
export function PatternField({
  seed,
  draw,
  rows = 14,
  cols = 6,
}: {
  seed: number
  draw: (x: number, y: number, row: number, col: number) => ReactNode
  rows?: number
  cols?: number
}): ReactNode {
  const next = rng(seed)
  const cells: ReactNode[] = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = 24 + col * 66 + (row % 2 ? 33 : 0) + (next() - 0.5) * 8
      const y = 24 + row * 60 + (next() - 0.5) * 8
      cells.push(<Fragment key={`${String(row)}-${String(col)}`}>{draw(x, y, row, col)}</Fragment>)
    }
  }
  return cells
}

const ARCH_SEED = 80
const ARCH_STEP = 25

/** common.js aArch: a round-topped window or doorway outline. */
export function archPath(x: number, y: number, w: number, h: number, jitter: number): string {
  const points: Point[] = [
    [x, y + h],
    [x, y + w / 2],
    [x + w * 0.07, y + w * 0.17],
    [x + w * 0.25, y + w * 0.03],
    [x + w / 2, y],
    [x + w * 0.75, y + w * 0.03],
    [x + w * 0.93, y + w * 0.17],
    [x + w, y + w / 2],
    [x + w, y + h],
  ]
  return rough(points, jitter, ARCH_SEED, true, ARCH_STEP)
}
