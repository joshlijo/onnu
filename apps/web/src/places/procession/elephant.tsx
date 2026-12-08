import type { ReactNode } from "react"
import { Fill, Stroke, path } from "../draw/paint"
import { blob, f, pts, rough, wob } from "../draw/paths"
import type { ProcPalette } from "./palettes"
import { Netti } from "./netti"
import { Riders } from "./riders"

// A caparisoned elephant seen from the front, origin between the front feet (proc-parts.js eleFront).

function Bells({ x, y, s, c }: { x: number; y: number; s: number; c: ProcPalette }): ReactNode {
  const bells: ReactNode[] = []
  for (let i = -4; i <= 4; i++)
    bells.push(
      <circle
        key={i}
        cx={f(x + i * 15 * s)}
        cy={f(y - 140 * s + Math.abs(i) * -3 * s)}
        r={f(4.6 * s)}
        fill={c.gold}
      />
    )
  return (
    <>
      <Stroke
        d={path`M${x - 62 * s} ${y - 128 * s}Q${x} ${y - 146 * s} ${x + 62 * s} ${y - 128 * s}`}
        stroke={c.goldD}
        width={3 * s}
      />
      {bells}
    </>
  )
}

function Body(props: { x: number; y: number; s: number; seed: number; c: ProcPalette }): ReactNode {
  const { x, y, s, seed, c } = props
  const e = c.ele
  const ed = c.eleD
  const el = c.eleL
  return (
    <>
      <Fill d={blob(x, y - 170 * s, 128 * s, 86 * s, 3 * s, seed, 18)} fill={ed} />
      <Fill
        d={rough(
          pts([x - 122 * s, y, x - 122 * s, y - 110 * s, x - 80 * s, y - 110 * s, x - 80 * s, y]),
          1.4 * s,
          seed + 1
        )}
        fill={ed}
      />
      <Fill
        d={rough(
          pts([x + 80 * s, y, x + 80 * s, y - 110 * s, x + 122 * s, y - 110 * s, x + 122 * s, y]),
          1.4 * s,
          seed + 2
        )}
        fill={ed}
      />
      <Fill
        d={rough(
          pts([x - 78 * s, y, x - 80 * s, y - 128 * s, x - 30 * s, y - 128 * s, x - 30 * s, y]),
          1.4 * s,
          seed + 3
        )}
        fill={e}
      />
      <Fill
        d={rough(
          pts([x + 30 * s, y, x + 30 * s, y - 128 * s, x + 80 * s, y - 128 * s, x + 78 * s, y]),
          1.4 * s,
          seed + 4
        )}
        fill={e}
      />
      <Stroke
        d={path`M${x - 74 * s} ${y - 6 * s}h40M${x + 36 * s} ${y - 6 * s}h40`}
        stroke="#f0e6d0"
        width={4 * s}
        opacity={0.6}
      />
      <Fill d={blob(x - 84 * s, y - 172 * s, 52 * s, 70 * s, 3 * s, seed + 5, 16)} fill={e} />
      <Fill d={blob(x + 84 * s, y - 172 * s, 52 * s, 70 * s, 3 * s, seed + 6, 16)} fill={e} />
      <Fill
        d={blob(x - 92 * s, y - 168 * s, 34 * s, 50 * s, 2 * s, seed + 7, 14)}
        fill={el}
        opacity={0.4}
      />
      <Fill
        d={blob(x + 92 * s, y - 168 * s, 34 * s, 50 * s, 2 * s, seed + 8, 14)}
        fill={el}
        opacity={0.4}
      />
      <Fill d={blob(x, y - 196 * s, 66 * s, 64 * s, 2 * s, seed + 9, 16)} fill={e} />
      <Fill d={blob(x - 28 * s, y - 246 * s, 30 * s, 22 * s, 1.5 * s, seed + 13, 12)} fill={e} />
      <Fill d={blob(x + 28 * s, y - 246 * s, 30 * s, 22 * s, 1.5 * s, seed + 14, 12)} fill={e} />
      <Fill
        d={wob(
          pts([
            x - 36 * s,
            y - 170 * s,
            x + 36 * s,
            y - 170 * s,
            x + 20 * s,
            y - 90 * s,
            x + 16 * s,
            y - 30 * s,
            x + 26 * s,
            y - 12 * s,
            x + 8 * s,
            y - 6 * s,
            x - 14 * s,
            y - 28 * s,
            x - 20 * s,
            y - 90 * s,
          ]),
          1.5 * s,
          seed + 10
        )}
        fill={e}
      />
      <Stroke
        d={path`M${x - 6 * s} ${y - 80 * s}h12M${x - 7 * s} ${y - 64 * s}h14M${x - 6 * s} ${y - 48 * s}h12`}
        stroke={ed}
        width={2.4 * s}
        opacity={0.7}
      />
      <Stroke
        d={path`M${x - 24 * s} ${y - 128 * s}Q${x - 48 * s} ${y - 110 * s} ${x - 46 * s} ${y - 86 * s}`}
        stroke={c.tusk}
        width={9 * s}
      />
      <Stroke
        d={path`M${x + 24 * s} ${y - 128 * s}Q${x + 48 * s} ${y - 110 * s} ${x + 46 * s} ${y - 86 * s}`}
        stroke={c.tusk}
        width={9 * s}
      />
      <Fill d={blob(x - 34 * s, y - 196 * s, 4 * s, 3 * s, 0.3 * s, seed + 11)} fill="#1e1416" />
      <Fill d={blob(x + 34 * s, y - 196 * s, 4 * s, 3 * s, 0.3 * s, seed + 12)} fill="#1e1416" />
    </>
  )
}

export function Elephant(props: {
  x: number
  y: number
  s: number
  col: string
  seed: number
  c: ProcPalette
}): ReactNode {
  const { x, y, s, col, seed, c } = props
  return (
    <g data-part="elephant">
      <Body x={x} y={y} s={s} seed={seed} c={c} />
      <Netti x={x} y={y} s={s} seed={seed + 20} c={c} />
      <Stroke
        d={path`M${x - 128 * s} ${y - 150 * s}Q${x - 136 * s} ${y - 196 * s} ${x - 118 * s} ${y - 238 * s}`}
        stroke={col}
        width={9 * s}
      />
      <Stroke
        d={path`M${x + 128 * s} ${y - 150 * s}Q${x + 136 * s} ${y - 196 * s} ${x + 118 * s} ${y - 238 * s}`}
        stroke={col}
        width={9 * s}
      />
      <Bells x={x} y={y} s={s} c={c} />
      <Riders x={x} y={y - 262 * s} s={s} col={col} seed={seed + 40} c={c} />
    </g>
  )
}
