import type { ReactNode } from "react"
import { Fill, Stroke, path } from "../draw/paint"
import { blob, f, pts, rough } from "../draw/paths"
import type { ProcPalette } from "./palettes"
import { Seller } from "./people"

// The snack stall and the night torches (proc-parts.js, proc4.js).

const STALL_STRIPES = 6
const STALL_JARS = ["#f2a0a0", "#f6c860", "#e88a4a", "#f2a0a0"]

/** A flaming torch on a pole, flickering. */
export function Torch({ x, y, h }: { x: number; y: number; h: number }): ReactNode {
  return (
    <>
      <Stroke d={path`M${x} ${y}V${y - h}`} stroke="#3a2a1e" width={5} />
      <Fill d={blob(x, y - h - 10, 40, 46, 4, x)} fill="#ffb347" opacity={0.18} />
      <g className="place-flick" data-mover="torch">
        <Fill d={path`M${x} ${y - h}q-12 -20 0 -40q12 20 0 40z`} fill="#ffcf5a" />
        <Fill d={path`M${x} ${y - h - 4}q-5 -9 0 -20q5 10 0 20z`} fill="#fff3c4" />
      </g>
    </>
  )
}

/** The snack stall at the crowd's edge: a striped awning, glass jars, a hanging bulb, the seller. */
export function Stall(props: {
  x: number
  y: number
  s: number
  seed: number
  c: ProcPalette
}): ReactNode {
  const { x, y, s, seed, c } = props
  const stripes: ReactNode[] = []
  for (let i = 0; i < STALL_STRIPES; i++)
    stripes.push(
      <Fill
        key={i}
        d={rough(
          pts([
            x - 74 * s + i * 25 * s,
            y - 110 * s,
            x - 49 * s + i * 25 * s,
            y - 110 * s,
            x - 46 * s + i * 25 * s,
            y - 84 * s,
            x - 71 * s + i * 25 * s,
            y - 84 * s,
          ]),
          0.6 * s,
          seed + i
        )}
        fill={i % 2 ? "#f6efe0" : "#2f6a9a"}
      />
    )
  return (
    <>
      <Stroke
        d={path`M${x - 60 * s} ${y}V${y - 110 * s}M${x + 60 * s} ${y}V${y - 110 * s}`}
        stroke={c.wood}
        width={5 * s}
      />
      <Fill
        d={rough(
          pts([x - 66 * s, y - 50 * s, x + 66 * s, y - 50 * s, x + 66 * s, y, x - 66 * s, y]),
          s,
          seed
        )}
        fill="#8a5a3a"
      />
      {stripes}
      {STALL_JARS.map((jar, i) => (
        <g key={i}>
          <Fill
            d={rough(
              pts([
                x - 52 * s + i * 28 * s,
                y - 50 * s,
                x - 32 * s + i * 28 * s,
                y - 50 * s,
                x - 32 * s + i * 28 * s,
                y - 76 * s,
                x - 52 * s + i * 28 * s,
                y - 76 * s,
              ]),
              0.6 * s,
              seed + 10 + i
            )}
            fill={jar}
            opacity={0.9}
          />
          <Fill
            d={rough(
              pts([
                x - 54 * s + i * 28 * s,
                y - 76 * s,
                x - 30 * s + i * 28 * s,
                y - 76 * s,
                x - 30 * s + i * 28 * s,
                y - 81 * s,
                x - 54 * s + i * 28 * s,
                y - 81 * s,
              ]),
              0.4 * s,
              seed + 20 + i
            )}
            fill="#d8d0c0"
          />
        </g>
      ))}
      <Stroke d={path`M${x} ${y - 84 * s}v8`} stroke="#3a2a20" width={1.5 * s} />
      <circle
        className="place-twinkle"
        data-mover="bulb"
        cx={x}
        cy={f(y - 72 * s)}
        r={f(4 * s)}
        fill="#fff2b8"
      />
      <Fill
        d={blob(x, y - 70 * s, 22 * s, 18 * s, 2 * s, seed + 30)}
        fill={c.lamp}
        opacity={0.25}
      />
      <Seller x={x + 86 * s} y={y} s={s * 0.9} seed={seed + 40} c={c} />
    </>
  )
}
