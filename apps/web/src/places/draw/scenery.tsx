import type { ReactNode } from "react"
import { blob, f, rng } from "./paths"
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

/** common.js cloud: three puffs drifting. */
export function Cloud(props: {
  x: number
  y: number
  size: number
  fill: string
  seed: number
  duration: number
  opacity?: number
}): ReactNode {
  const { x, y, size: s, fill, seed, duration, opacity = 0.95 } = props
  return (
    <g
      className="place-drift"
      data-mover="cloud"
      style={{ animationDuration: seconds(duration), animationDelay: seconds(-seed * 3) }}
      opacity={opacity}
    >
      <Fill d={blob(x, y, 60 * s, 24 * s, 3, seed)} fill={fill} />
      <Fill d={blob(x - 40 * s, y + 6 * s, 40 * s, 19 * s, 3, seed + 1)} fill={fill} />
      <Fill d={blob(x + 44 * s, y + 7 * s, 44 * s, 19 * s, 3, seed + 2)} fill={fill} />
    </g>
  )
}
