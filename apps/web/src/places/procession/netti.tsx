import type { ReactNode } from "react"
import { Fill } from "../draw/paint"
import { blob, f, pts, wob } from "../draw/paths"
import type { ProcPalette } from "./palettes"

// The elephant's forehead plate (proc-parts.js nettiFront).

const BOSS_ROWS = 9

/** Nettipattam: the gold forehead plate with rows of bosses and a fringe of bells. */
export function Netti(props: {
  x: number
  y: number
  s: number
  seed: number
  c: ProcPalette
}): ReactNode {
  const { x, y, s, seed, c } = props
  const top = y - 250 * s
  const bot = y - 96 * s
  const bosses: ReactNode[] = []
  for (let row = 0; row < BOSS_ROWS; row++) {
    const yy = top + 18 * s + row * 15 * s
    const half = row < 3 ? 36 - row * 2 : 30 - row * 3
    for (let k = -half; k <= half; k += 12)
      bosses.push(
        <circle
          key={`${String(row)}-${String(k)}`}
          cx={f(x + k * s)}
          cy={f(yy)}
          r={f(3.6 * s)}
          fill={row % 2 ? "#fff0b0" : c.goldD}
        />
      )
  }
  const bells: ReactNode[] = []
  for (let i = -3; i <= 3; i++)
    bells.push(
      <circle
        key={i}
        cx={f(x + i * 7 * s)}
        cy={f(bot + 16 * s + Math.abs(i) * -2 * s)}
        r={f(3.2 * s)}
        fill={c.gold}
      />
    )
  return (
    <>
      <Fill
        d={wob(
          pts([
            x - 56 * s,
            top + 26 * s,
            x - 30 * s,
            top + 4 * s,
            x,
            top,
            x + 30 * s,
            top + 4 * s,
            x + 56 * s,
            top + 26 * s,
            x + 34 * s,
            top + 70 * s,
            x + 20 * s,
            bot,
            x,
            bot + 10 * s,
            x - 20 * s,
            bot,
            x - 34 * s,
            top + 70 * s,
          ]),
          1.2 * s,
          seed
        )}
        fill={c.red}
      />
      <Fill
        d={wob(
          pts([
            x - 48 * s,
            top + 28 * s,
            x - 26 * s,
            top + 10 * s,
            x,
            top + 6 * s,
            x + 26 * s,
            top + 10 * s,
            x + 48 * s,
            top + 28 * s,
            x + 28 * s,
            top + 70 * s,
            x + 15 * s,
            bot - 6 * s,
            x,
            bot + 2 * s,
            x - 15 * s,
            bot - 6 * s,
            x - 28 * s,
            top + 70 * s,
          ]),
          s,
          seed + 1
        )}
        fill={c.gold}
      />
      {bosses}
      {bells}
      <Fill d={blob(x, top + 22 * s, 10 * s, 10 * s, 0.6 * s, seed + 3)} fill="#fff0b0" />
    </>
  )
}
