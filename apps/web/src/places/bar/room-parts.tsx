import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, marks, pts, rough, wob } from "../draw/paths"
import { Halo } from "./halo"
import { BAR } from "./palette"

// bar-parts.js: the wooden mezzanine, the counter, pendant lamps.

export function Mezzanine({
  x0,
  x1,
  y,
  seed,
}: {
  x0: number
  x1: number
  y: number
  seed: number
}): ReactNode {
  let rails = ""
  for (let x = x0 + 8; x < x1; x += 20) rails += path`M${x} ${y - 56}V${y}`
  return (
    <>
      <Stroke d={rails} stroke={BAR.wood} width={6} />
      <Stroke
        d={rails}
        stroke={BAR.woodLt}
        width={1.6}
        opacity={0.5}
        transform="translate(-1.5,0)"
      />
      <Fill
        d={rough(pts([x0, y - 66, x1, y - 66, x1, y - 54, x0, y - 54]), 1, seed + 1)}
        fill={BAR.woodLt}
      />
      <Fill
        d={rough(pts([x0, y - 4, x1, y - 4, x1, y + 4, x0, y + 4]), 1, seed + 2)}
        fill={BAR.wood}
      />
      <Fill
        d={rough(pts([x0, y + 4, x1, y + 4, x1, y + 34, x0, y + 34]), 1.2, seed + 3)}
        fill={BAR.woodDk}
      />
      <Stroke d={path`M${x0} ${y + 6}H${x1}`} stroke={BAR.woodLt} width={2} opacity={0.6} />
    </>
  )
}

/** The dark wooden bar counter, its top edge catching the light. */
export function BarCounter({
  x0,
  x1,
  yt,
  yb,
  seed,
}: {
  x0: number
  x1: number
  yt: number
  yb: number
  seed: number
}): ReactNode {
  let panels = ""
  for (let x = x0 + 40; x < x1; x += 90) panels += path`M${x} ${yt + 22}V${yb - 14}`
  return (
    <>
      <Fill d={rough(pts([x0, yt + 10, x1, yt + 10, x1, yb, x0, yb]), 1.5, seed)} fill={BAR.wood} />
      <Stroke d={panels} stroke={BAR.woodDk} width={4} opacity={0.7} />
      <Stroke
        d={marks(x0, yt + 14, x1 - x0, yb - yt - 20, 60, seed + 1, 30, Math.PI / 2, 0.05)}
        stroke={BAR.woodLt}
        width={2}
        opacity={0.4}
      />
      <Fill
        d={rough(pts([x0 - 8, yt, x1 + 8, yt, x1 + 8, yt + 12, x0 - 8, yt + 12]), 1, seed + 2)}
        fill={BAR.woodDk}
      />
      <Stroke
        d={path`M${x0 - 8} ${yt + 1}H${x1 + 8}`}
        stroke={BAR.glow2}
        width={2.4}
        opacity={0.85}
      />
      <Stroke d={path`M${x0} ${yb - 18}H${x1}`} stroke="#c89a4a" width={4} opacity={0.8} />
    </>
  )
}

/** A pendant lamp and its cone of light. */
export function Pendant(props: {
  x: number
  y0: number
  y1: number
  s: number
  seed: number
  cone?: number
}): ReactNode {
  const { x, y0, y1, s, seed, cone = 180 } = props
  return (
    <>
      <Fill
        d={wob(
          pts([
            x - 12 * s,
            y1 + 8 * s,
            x + 12 * s,
            y1 + 8 * s,
            x + 70 * s,
            y1 + cone * s,
            x - 70 * s,
            y1 + cone * s,
          ]),
          2,
          seed
        )}
        fill="#ffd98a"
        opacity={0.09}
      />
      <Halo x={x} y={y1 + 12 * s} rx={40 * s} ry={22 * s} colour="#fff0c0" opacity={0.5} />
      <Stroke d={path`M${x} ${y0}V${y1 - 12 * s}`} stroke={BAR.iron} width={2} />
      <Fill
        d={wob(
          pts([
            x - 22 * s,
            y1 + 8 * s,
            x - 18 * s,
            y1 - 4 * s,
            x,
            y1 - 14 * s,
            x + 18 * s,
            y1 - 4 * s,
            x + 22 * s,
            y1 + 8 * s,
          ]),
          0.6,
          seed + 1
        )}
        fill="#2a2422"
      />
      <Fill d={blob(x, y1 + 9 * s, 12 * s, 4 * s, 0.3, seed + 2)} fill="#fff4cc" />
    </>
  )
}
