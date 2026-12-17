import { Fragment, type ReactNode } from "react"
import { at, Fill, path, Stroke } from "../draw/paint"
import { blob, f, pts, rng, rough } from "../draw/paths"
import { Palm } from "../draw/scenery"
import { lowerWireY } from "./wire"

// Bangalore from above and around: rooftops, lit windows, rain-tree crowns, crows.

/** coffee.js roofs: flat roofs, black water tanks, a stair room, the odd palm. */
export function Roofs(props: {
  y: number
  seed: number
  colour: string
  tank: string
  h0?: number
  h1?: number
  palm?: string
}): ReactNode {
  const { y, seed, colour, tank, h0 = 50, h1 = 150, palm } = props
  const next = rng(seed)
  const roofs: ReactNode[] = []
  for (let x = -30; x < 1640;) {
    const w = 90 + next() * 140
    const h = h0 + next() * (h1 - h0)
    const s = seed + Math.floor(x)
    const parts: ReactNode[] = [
      <Fill
        key="roof"
        d={rough(pts([x, y + 40, x + w, y + 40, x + w, y - h, x, y - h]), 1.6, s)}
        fill={colour}
      />,
    ]
    if (next() < 0.55) {
      const tx = x + 12 + next() * (w - 60)
      parts.push(
        <Fill
          key="tank"
          d={rough(
            pts([tx, y - h, tx + 34, y - h, tx + 32, y - h - 36, tx + 2, y - h - 36]),
            1,
            s + 1
          )}
          fill={tank}
        />,
        <Fill key="lid" d={blob(tx + 17, y - h - 37, 17, 5, 1, s + 2)} fill={tank} />
      )
    }
    if (next() < 0.3) {
      parts.push(
        <Fill
          key="stair"
          d={rough(
            pts([
              x + w - 60,
              y - h,
              x + w - 14,
              y - h,
              x + w - 14,
              y - h - 40,
              x + w - 60,
              y - h - 40,
            ]),
            1,
            s + 3
          )}
          fill={colour}
        />
      )
    }
    if (palm !== undefined && next() < 0.25) {
      const height = 150 + next() * 60
      const lean = (next() - 0.5) * 40
      parts.push(
        <Palm
          key="palm"
          x={x + w * 0.5}
          y={y - h + 10}
          h={height}
          lean={lean}
          trunk={palm}
          leaf={palm}
          seed={s + 4}
          scale={0.7}
        />
      )
    }
    roofs.push(<Fragment key={x}>{parts}</Fragment>)
    x += w - 4
  }
  return roofs
}

/** coffee.js windows: small lit squares; every seventh twinkles. */
export function Windows(props: {
  y0: number
  y1: number
  seed: number
  count: number
  colour: string
  opacity?: number
}): ReactNode {
  const { y0, y1, seed, count, colour, opacity = 1 } = props
  const next = rng(seed)
  return Array.from({ length: count }, (_, i) => {
    const x = next() * 1600
    const y = y0 + next() * (y1 - y0)
    const twinkles = i % 7 === 0
    return (
      <rect
        key={i}
        className={twinkles ? "place-twinkle" : undefined}
        data-mover={twinkles ? "window" : undefined}
        x={f(x)}
        y={f(y)}
        width={f(5 + next() * 6)}
        height={f(5 + next() * 5)}
        fill={colour}
        opacity={(opacity * (0.6 + next() * 0.4)).toFixed(2)}
      />
    )
  })
}

/** coffee-day.js crown: a crown of leaves from overlapping dabs. */
export function Crown(props: {
  x: number
  y: number
  rx: number
  ry: number
  colours: readonly string[]
  seed: number
  count?: number
}): ReactNode {
  const { x, y, rx, ry, colours, seed, count = 26 } = props
  const next = rng(seed)
  const dabs = Array.from({ length: count }, (_, i) => {
    const a = next() * Math.PI * 2
    const d = Math.sqrt(next())
    const bx = x + Math.cos(a) * rx * 0.8 * d
    const by = y + Math.sin(a) * ry * 0.75 * d
    const shape = blob(
      bx,
      by,
      rx * (0.18 + next() * 0.14),
      ry * (0.18 + next() * 0.14),
      rx * 0.02,
      seed + i + 1,
      10
    )
    const colour = colours[1 + Math.floor(next() * (colours.length - 1))] ?? ""
    return (
      <Fill key={i} d={shape} fill={colour} opacity={Number((0.75 + next() * 0.25).toFixed(2))} />
    )
  })
  return (
    <>
      <Fill d={blob(x, y, rx, ry, rx * 0.06, seed, 20)} fill={colours[0] ?? ""} />
      {dabs}
    </>
  )
}

// The crow's legs run from LEG_TOP to the feet, in the crow's own units (before `scale`).
const CROW_LEG_TOP = -6
const CROW_LEG_LENGTH = 10
export const CROW_FEET_Y = CROW_LEG_TOP + CROW_LEG_LENGTH

/** The y that puts a crow's feet on the lower wire at `x`; `wireY` is the wire's base y. */
export function crowPerchY(wireY: number, x: number, scale: number): number {
  return lowerWireY(wireY, x) - CROW_FEET_Y * scale
}

/** coffee-day.js crow, perched. */
export function Crow({ x, y, scale }: { x: number; y: number; scale: number }): ReactNode {
  return (
    <g data-part="crow" transform={at(x, y, scale)}>
      <Fill d={blob(0, -18, 20, 13, 1, 880)} fill="#26242a" />
      <Fill d={blob(17, -30, 9, 9, 0.6, 881)} fill="#26242a" />
      <Fill d="M25 -31l12 3-12 3z" fill="#3a363c" />
      <Fill d="M-18 -16l-22 8 4 -12z" fill="#26242a" />
      <Stroke
        d={path`M-2 ${CROW_LEG_TOP}v${CROW_LEG_LENGTH}M6 ${CROW_LEG_TOP}v${CROW_LEG_LENGTH}`}
        stroke="#3a363c"
        width={2.4}
      />
      <circle cx="19" cy="-32" r="1.6" fill="#e8e4d8" />
    </g>
  )
}
