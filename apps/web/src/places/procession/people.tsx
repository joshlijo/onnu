import type { ReactNode } from "react"
import { Fill, Stroke, path } from "../draw/paint"
import { blob, f, pts, rng, rough, wob } from "../draw/paths"
import type { ProcPalette } from "./palettes"

// The people on the ground (proc-parts.js): a chenda drummer, the stall's seller, a crowd.

const CROWD_COLOURS = [
  "#c0392b",
  "#f6efe0",
  "#e8a33a",
  "#2e6fa3",
  "#f6efe0",
  "#7a3b95",
  "#2f8a5a",
  "#d9534f",
]

/** A chenda drummer: white mundu, a tall drum hung at the hip, sticks raised on alternate beats. */
export function Drummer(props: {
  x: number
  y: number
  s: number
  seed: number
  up: boolean
  c: ProcPalette
}): ReactNode {
  const { x, y, s, seed, up, c } = props
  const arm = up ? -30 : -12
  return (
    <g data-part="drummer">
      <Fill
        d={wob(
          pts([x - 11 * s, y, x + 11 * s, y, x + 9 * s, y - 36 * s, x - 9 * s, y - 36 * s]),
          s,
          seed
        )}
        fill={c.mundu}
      />
      <Fill
        d={wob(
          pts([
            x - 10 * s,
            y - 36 * s,
            x + 10 * s,
            y - 36 * s,
            x + 8 * s,
            y - 66 * s,
            x - 8 * s,
            y - 66 * s,
          ]),
          s,
          seed + 1
        )}
        fill={c.skin}
      />
      <Stroke
        d={path`M${x - 8 * s} ${y - 60 * s}L${x + 9 * s} ${y - 36 * s}`}
        stroke={c.mundu}
        width={4 * s}
      />
      <Fill d={blob(x, y - 74 * s, 7 * s, 8 * s, 0.5 * s, seed + 2, 10)} fill={c.skin} />
      <Fill d={blob(x, y - 79 * s, 7 * s, 4 * s, 0.4 * s, seed + 3, 8)} fill={c.hair} />
      <Fill
        d={rough(
          pts([
            x + 4 * s,
            y - 52 * s,
            x + 22 * s,
            y - 52 * s,
            x + 22 * s,
            y - 14 * s,
            x + 4 * s,
            y - 14 * s,
          ]),
          0.8 * s,
          seed + 4
        )}
        fill="#c08a4a"
      />
      <Fill d={blob(x + 13 * s, y - 52 * s, 9 * s, 3 * s, 0.3 * s, seed + 5)} fill="#f4e4c0" />
      <Stroke
        d={path`M${x + 4 * s} ${y - 40 * s}h18M${x + 4 * s} ${y - 28 * s}h18`}
        stroke={c.red}
        width={2 * s}
      />
      <Stroke
        d={path`M${x + 8 * s} ${y - 58 * s}l${f(6 * s)} ${f(arm * s)}M${x - 6 * s} ${y - 58 * s}l${f(16 * s)} ${f((arm + 6) * s)}`}
        stroke="#4a2a1a"
        width={2.4 * s}
      />
    </g>
  )
}

/** The stall's seller, in a blue mundu. */
export function Seller(props: {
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
          pts([x - 11 * s, y, x + 11 * s, y, x + 9 * s, y - 36 * s, x - 9 * s, y - 36 * s]),
          s,
          seed
        )}
        fill="#3a6a8a"
      />
      <Fill
        d={wob(
          pts([
            x - 10 * s,
            y - 36 * s,
            x + 10 * s,
            y - 36 * s,
            x + 8 * s,
            y - 64 * s,
            x - 8 * s,
            y - 64 * s,
          ]),
          s,
          seed + 1
        )}
        fill="#e8d4a8"
      />
      <Fill d={blob(x, y - 72 * s, 7 * s, 8 * s, 0.5 * s, seed + 2, 10)} fill={c.skin} />
      <Fill d={blob(x, y - 77 * s, 7 * s, 4 * s, 0.4 * s, seed + 3, 8)} fill={c.hair} />
    </>
  )
}

/** A crowd of small figures: heads and shoulders in many colours. */
export function Crowd(props: {
  from: number
  until: number
  y: number
  seed: number
  count: number
  s: number
  c: ProcPalette
}): ReactNode {
  const { from, until, y, seed, count, s, c } = props
  const next = rng(seed)
  const people: ReactNode[] = []
  for (let i = 0; i < count; i++) {
    const x = from + next() * (until - from)
    const yy = y + next() * 10 * s
    const col = CROWD_COLOURS[Math.floor(next() * CROWD_COLOURS.length)] ?? "#c0392b"
    people.push(
      <g key={i}>
        <Fill
          d={rough(
            pts([x - 7 * s, yy, x + 7 * s, yy, x + 5 * s, yy - 22 * s, x - 5 * s, yy - 22 * s]),
            0.5 * s,
            seed + i
          )}
          fill={col}
        />
        <Fill d={blob(x, yy - 28 * s, 5 * s, 6 * s, 0.4 * s, seed + 100 + i, 8)} fill={c.skin} />
        <Fill d={blob(x, yy - 31 * s, 5 * s, 3 * s, 0.3 * s, seed + 200 + i, 8)} fill={c.hair} />
      </g>
    )
  }
  return people
}
