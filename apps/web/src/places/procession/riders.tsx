import type { ReactNode } from "react"
import { Fill, Stroke, path } from "../draw/paint"
import { blob, pts, wob } from "../draw/paths"
import { Umbrella, Whisk } from "./umbrella-whisk"
import type { ProcPalette } from "./palettes"

// The riders on an elephant's back (proc-parts.js): an umbrella in the middle that twirls, a peacock
// fan and a white whisk that waves at the sides.

/** Aalavattam: a round fan of peacock feathers on a pole. */
function Fan(props: { x: number; y: number; r: number; seed: number; c: ProcPalette }): ReactNode {
  const { x, y, r, seed, c } = props
  return (
    <>
      <Stroke d={path`M${x} ${y}V${y + r * 2.6}`} stroke={c.wood} width={r * 0.12} />
      <Fill d={blob(x, y, r, r, r * 0.05, seed, 16)} fill="#2f6a5a" />
      <Fill d={blob(x, y, r * 0.75, r * 0.75, r * 0.04, seed + 1, 14)} fill="#3f8a6a" />
      <Fill d={blob(x, y, r * 0.5, r * 0.5, r * 0.03, seed + 2, 12)} fill={c.gold} />
      <Fill d={blob(x, y, r * 0.24, r * 0.24, r * 0.02, seed + 3, 10)} fill="#2a4a8a" />
    </>
  )
}

/** A rider sitting on the elephant, seen to the waist. */
function Rider(props: {
  x: number
  y: number
  s: number
  seed: number
  c: ProcPalette
}): ReactNode {
  const { x, y, s, seed, c } = props
  return (
    <>
      <Fill
        d={wob(
          pts([x - 10 * s, y, x + 10 * s, y, x + 8 * s, y - 26 * s, x - 8 * s, y - 26 * s]),
          s,
          seed
        )}
        fill={c.skin}
      />
      <Fill
        d={wob(
          pts([
            x - 12 * s,
            y - 4 * s,
            x + 12 * s,
            y - 4 * s,
            x + 12 * s,
            y + 6 * s,
            x - 12 * s,
            y + 6 * s,
          ]),
          s,
          seed + 1
        )}
        fill={c.mundu}
      />
      <Fill d={blob(x, y - 34 * s, 7 * s, 8 * s, 0.6 * s, seed + 2, 10)} fill={c.skin} />
      <Fill d={blob(x, y - 39 * s, 7 * s, 4 * s, 0.5 * s, seed + 3, 8)} fill={c.hair} />
    </>
  )
}

/** Three riders on the back: the umbrella in the middle, a fan and a whisk at the sides. */
export function Riders(props: {
  x: number
  y: number
  s: number
  col: string
  seed: number
  c: ProcPalette
}): ReactNode {
  const { x, y, s, col, seed, c } = props
  return (
    <>
      <Fan x={x - 30 * s} y={y - 74 * s} r={14 * s} seed={seed} c={c} />
      <Whisk x={x + 30 * s} y={y - 60 * s} h={26 * s} seed={seed + 1} lean={6 * s} c={c} />
      <Umbrella x={x} y={y - 118 * s} r={50 * s} col={col} seed={seed + 2} c={c} />
      <Rider x={x - 30 * s} y={y} s={s * 0.9} seed={seed + 3} c={c} />
      <Rider x={x + 30 * s} y={y} s={s * 0.9} seed={seed + 4} c={c} />
      <Rider x={x} y={y - 2 * s} s={s} seed={seed + 5} c={c} />
    </>
  )
}
