import type { ReactNode } from "react"
import { at, Fill, path, Stroke, seconds } from "../draw/paint"
import { blob, pts, rough } from "../draw/paths"

// The sea window's small parts, each as a.js and a2.js draw it.

/** a2.js a2Boat: a hull with an optional sail. */
export function Boat(props: { x: number; y: number; hull: string; sail: string }): ReactNode {
  const { x, y, hull, sail } = props
  return (
    <>
      <Fill
        d={rough(pts([x, y, x + 100, y - 6, x + 92, y + 8, x + 8, y + 12]), 1, 21)}
        fill={hull}
      />
      {sail === "" ? null : (
        <Fill d={rough(pts([x + 50, y - 6, x + 54, y - 52, x + 84, y - 8]), 1, 22)} fill={sail} />
      )}
    </>
  )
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

/** Gulls going home: each drifts at its own pace. */
export function Birds(props: {
  spots: readonly (readonly [number, number])[]
  colour: string
  wing: number
  width: number
}): ReactNode {
  const { spots, colour, wing, width } = props
  return spots.map(([x, y], i) => (
    <g
      key={i}
      className="place-drift"
      data-mover="birds"
      style={{ animationDuration: seconds(22 + i * 4), animationDelay: seconds(-i * 5) }}
    >
      <Stroke
        d={path`M${x} ${y}q${wing / 2} ${-wing / 2} ${wing} 0q${wing / 2} ${-wing / 2} ${wing} 0`}
        stroke={colour}
        width={width}
      />
    </g>
  ))
}

/** a2.js a2Fan: a ceiling fan seen from the side, turning. */
export function Fan({ x, y, size }: { x: number; y: number; size: number }): ReactNode {
  return (
    <>
      <Stroke d={path`M${x} 0V${y}`} stroke="#5b4636" width={4} />
      <g transform={`${at(x, y)} scale(1,.26)`}>
        <g className="beach-spin" data-mover="fan">
          {[0, 90, 180, 270].map((angle) => (
            <ellipse
              key={angle}
              cx={70 * size}
              cy={0}
              rx={64 * size}
              ry={17 * size}
              fill="#7a5a42"
              transform={`rotate(${String(angle)})`}
            />
          ))}
          <circle r={14 * size} fill="#4d3828" />
        </g>
      </g>
    </>
  )
}

/** The mover that replaced the steam: a slow wave line rolling along the shore. */
export function WaveLine(props: {
  d: string
  colour: string
  width: number
  opacity: number
}): ReactNode {
  return (
    <g className="beach-wave" data-mover="wave">
      <Stroke d={props.d} stroke={props.colour} width={props.width} opacity={props.opacity} />
    </g>
  )
}

const BULB_WIRE = "#1a1530"

/** A hanging bulb lighting the ledge; `halo` holds the three glows' radii, core first. */
export function Bulb(props: {
  x: number
  halo: readonly (readonly [number, number])[]
}): ReactNode {
  const { x, halo } = props
  const [core, mid, wide] = halo
  if (core === undefined || mid === undefined || wide === undefined) return null
  return (
    <g className="place-sway" data-mover="bulb" style={{ transformOrigin: `${String(x)}px 0px` }}>
      <path d={path`M${x} 0V118`} stroke={BULB_WIRE} strokeWidth={3} fill="none" />
      <Fill d={blob(x, 136, core[0], core[1], 1, 72)} fill="#ffe19a" />
      <Fill d={blob(x, 136, mid[0], mid[1], 4, 73)} fill="#ffcf6b" opacity={0.25} />
      <Fill d={blob(x, 136, wide[0], wide[1], 6, 74)} fill="#ffcf6b" opacity={0.12} />
    </g>
  )
}

const PLEATS = 9

/** a.js aCurtain: the still curtain the day and the night keep. */
export function StillCurtain(props: {
  fill: string
  pleat: string
  top: string
  seed: number
}): ReactNode {
  const { fill, pleat, top, seed } = props
  const cloth = rough(pts([1400, 60, 1580, 56, 1590, 650, 1400, 650]), 2, seed)
  const folds = Array.from({ length: PLEATS }, (_, i) => {
    const x = 1415 + i * 18
    return path`M${x} 70L${x + (i % 2 ? 14 : -4)} 650`
  }).join("")
  return (
    <>
      <path d={cloth} fill="#1a1020" opacity={0.26} transform="translate(6,8)" />
      <Fill d={cloth} fill={fill} />
      <Stroke d={folds} stroke={pleat} width={9} />
      <Fill d={rough(pts([1400, 60, 1580, 56, 1580, 80, 1400, 84]), 1, seed + 1)} fill={top} />
    </>
  )
}

/** The wide kite, sway-ing on its string. */
export function Kite({
  x,
  y,
  fill,
  string,
}: {
  x: number
  y: number
  fill: string
  string: string
}): ReactNode {
  return (
    <g
      className="place-sway"
      data-mover="kite"
      style={{ transformOrigin: `${String(x)}px ${String(y)}px` }}
    >
      <Fill d={path`M${x} ${y - 14}l16 14-16 24-16-24z`} fill={fill} />
      <Stroke d={path`M${x} ${y + 24}q-10 20 4 36t-6 30`} stroke={string} width={3} />
    </g>
  )
}

/** The phone's smaller kite, swaying on its string. */
export function TallKite({
  x,
  y,
  fill,
  string,
}: {
  x: number
  y: number
  fill: string
  string: string
}): ReactNode {
  return (
    <g
      className="place-sway"
      data-mover="kite"
      style={{ transformOrigin: `${String(x)}px ${String(y)}px` }}
    >
      <Fill d={path`M${x} ${y - 14}l12 11-12 19-12-19z`} fill={fill} />
      <Stroke d={path`M${x} ${y + 8}q-8 16 3 28t-4 24`} stroke={string} width={2.5} />
    </g>
  )
}
