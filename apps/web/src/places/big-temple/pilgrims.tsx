import type { ReactNode } from "react"
import { Fill, Stroke, at, seconds, type MoverStyle } from "../draw/paint"
import { blob, f, pts, rough, wob } from "../draw/paths"

// p3.js walker and stroll: devotees walking slowly across the courtyard, legs stepping. Each loops
// off one side and back in at the other; the delay puts each at x0 at time zero, so a still frame
// shows them where they are drawn.

const SKIN = "#6b4a2e"
const LEG = "#3a2a20"

export type PilgrimSpec = {
  cloth: string
  top: string
  basket: boolean
  seed: number
}

function Pilgrim({ cloth, top, basket, seed }: PilgrimSpec): ReactNode {
  return (
    <>
      <g className="temple-leg-back">
        <Stroke d="M-2 -30L-2 0" stroke={LEG} width={4} />
      </g>
      <g className="temple-leg-front">
        <Stroke d="M2 -30L2 0" stroke={LEG} width={4} />
      </g>
      <Fill d={wob(pts([-8, -28, 8, -28, 7, -62, -7, -62]), 0.8, seed)} fill={top} />
      <Fill d={wob(pts([-9, -14, 9, -14, 7, -36, -7, -36]), 0.8, seed + 1)} fill={cloth} />
      <Fill d={blob(0, -70, 6, 7, 0.4, seed + 2, 8)} fill={SKIN} />
      <Stroke d="M5 -54L12 -40" stroke={SKIN} width={3.4} />
      {basket ? (
        <g data-part="basket">
          <Fill
            d={rough(pts([-10, -76, 10, -76, 8, -86, -8, -86]), 0.6, seed + 3)}
            fill="#a8743c"
          />
          <Fill d={blob(-4, -88, 4, 3, 0.3, seed + 4, 8)} fill="#f2c230" />
          <Fill d={blob(4, -89, 4, 3, 0.3, seed + 5, 8)} fill="#e85a3a" />
        </g>
      ) : null}
    </>
  )
}

export type StrollSpec = PilgrimSpec & {
  x: number
  y: number
  scale: number
  /** 1 walks right, -1 walks left. */
  dir: 1 | -1
  duration: number
}

/** One pilgrim walking between `lo` and `hi`. */
export function Stroll({ spec, lo, hi }: { spec: StrollSpec; lo: number; hi: number }): ReactNode {
  const { x, y, scale, dir, duration } = spec
  const a = dir > 0 ? lo - x : hi - x
  const b = dir > 0 ? hi - x : lo - x
  const delay = (-a / (b - a)) * duration
  const style: MoverStyle = {
    "--a": `${String(f(a))}px`,
    "--b": `${String(f(b))}px`,
    animationDuration: seconds(duration),
    animationDelay: seconds(-f(delay)),
  }
  return (
    <g className="temple-stroll" data-mover="pilgrim" style={style}>
      <g transform={at(x, y, dir * scale, scale)}>
        <Pilgrim {...spec} />
      </g>
    </g>
  )
}

const STAND_COLOURS = ["#c0392b", "#e8a33a", "#f4efe6", "#2e6fa3", "#d9534f", "#f4efe6", "#7a3b95"]
const STAND_XS = [236, 272, 430, 1118, 1184, 1236, 1498]

/** p3.js tmPilgrims: the day's pilgrims standing small along the wall, wide only. */
export function StandingPilgrims(): ReactNode {
  return STAND_XS.map((x, i) => (
    <g key={x}>
      <Fill
        d={rough(pts([x - 6, 790, x + 6, 790, x + 4, 764, x - 4, 764]), 0.6, x)}
        fill={STAND_COLOURS[i] ?? "#f4efe6"}
      />
      <Fill d={blob(x, 758, 4.6, 5, 0.3, i, 8)} fill={SKIN} />
      <Stroke d={`M${String(x - 2)} 790v6M${String(x + 2)} 790v6`} stroke={LEG} width={2} />
    </g>
  ))
}
