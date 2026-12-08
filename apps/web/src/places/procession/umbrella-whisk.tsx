import type { ReactNode } from "react"
import { Fill, Stroke, path, seconds } from "../draw/paint"
import { blob, f, marks, pts, wob } from "../draw/paths"
import type { ProcPalette } from "./palettes"

// The two things that move on an elephant's back (proc-parts.js umbrella, whisk): an umbrella that
// twirls and a white whisk that waves, each at its own pace.

const PERIOD_STEPS = 4
const PHASE_STEPS = 7
const WAVE_STEPS = 5

/** Muthukuda: a tiered silk umbrella with a gold rim and hanging fringe, on a pole, turning. */
export function Umbrella(props: {
  x: number
  y: number
  r: number
  col: string
  seed: number
  c: ProcPalette
}): ReactNode {
  const { x, y, r, col, seed, c } = props
  const fringe: number[] = []
  for (let i = 0; i <= 10; i++) fringe.push(i)
  const fringeD = fringe
    .map((i) => {
      const fx = x - r + i * r * 0.2
      return path`M${f(fx)} ${f(y + r * 0.35 - Math.sin((i / 10) * Math.PI) * r * 0.05)}v${f(r * 0.22)}`
    })
    .join("")
  return (
    <g
      className="proc-twirl"
      data-mover="umbrella"
      style={{
        animationDuration: seconds((2.6 + (seed % PERIOD_STEPS) * 0.5).toFixed(1)),
        animationDelay: seconds(`-${((seed % PHASE_STEPS) * 0.6).toFixed(1)}`),
      }}
    >
      <Stroke d={path`M${x} ${y + r * 0.2}V${y + r * 1.9}`} stroke={c.wood} width={r * 0.09} />
      <Fill
        d={wob(
          pts([
            x - r,
            y + r * 0.35,
            x - r * 0.82,
            y - r * 0.12,
            x - r * 0.45,
            y - r * 0.42,
            x,
            y - r * 0.52,
            x + r * 0.45,
            y - r * 0.42,
            x + r * 0.82,
            y - r * 0.12,
            x + r,
            y + r * 0.35,
          ]),
          r * 0.03,
          seed
        )}
        fill={col}
      />
      <Fill
        d={wob(
          pts([
            x - r * 0.62,
            y - r * 0.08,
            x - r * 0.3,
            y - r * 0.32,
            x,
            y - r * 0.38,
            x + r * 0.3,
            y - r * 0.32,
            x + r * 0.62,
            y - r * 0.08,
            x + r * 0.3,
            y - r * 0.02,
            x - r * 0.3,
            y - r * 0.02,
          ]),
          r * 0.02,
          seed + 1
        )}
        fill={c.gold}
        opacity={0.85}
      />
      <Fill d={blob(x, y - r * 0.56, r * 0.12, r * 0.14, r * 0.01, seed + 2)} fill={c.gold} />
      <Stroke d={fringeD} stroke={c.gold} width={r * 0.06} />
      <Stroke d={path`M${x - r} ${y + r * 0.35}H${x + r}`} stroke={c.goldD} width={r * 0.05} />
    </g>
  )
}

/** Venchamaram: a white yak-tail whisk, waving. */
export function Whisk(props: {
  x: number
  y: number
  h: number
  seed: number
  lean: number
  c: ProcPalette
}): ReactNode {
  const { x, y, h, seed, lean, c } = props
  return (
    <g
      className="proc-wave"
      data-mover="whisk"
      style={{ animationDelay: seconds(`-${((seed % WAVE_STEPS) * 0.5).toFixed(1)}`) }}
    >
      <Stroke
        d={path`M${x} ${y}L${x - lean * 0.2} ${y + h * 1.4}`}
        stroke={c.goldD}
        width={h * 0.08}
      />
      <Fill
        d={wob(
          pts([
            x,
            y + h * 0.1,
            x - h * 0.24 + lean,
            y - h * 0.4,
            x + lean * 0.6,
            y - h * 0.95,
            x + h * 0.24 + lean,
            y - h * 0.4,
          ]),
          h * 0.04,
          seed
        )}
        fill="#fbf6ea"
      />
      <Stroke
        d={marks(
          x - h * 0.12 + lean * 0.3,
          y - h * 0.8,
          h * 0.24,
          h * 0.8,
          6,
          seed + 5,
          h * 0.3,
          -Math.PI / 2,
          0.3
        )}
        stroke="#e8dcc4"
        width={h * 0.04}
      />
    </g>
  )
}
