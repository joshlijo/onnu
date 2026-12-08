import type { ReactNode } from "react"
import { Fill, Stroke, at, seconds } from "../draw/paint"
import { blob, pts, rough, wob } from "../draw/paths"
import type { TeaPalette } from "./palettes"

// The tea hills' parts shared by the wide and the tall scene (p2.js, tea-hills-tall-four.js).

const HUT_SIDE = 120
const HUT_WALL = 70
const HUT_ROOF = 128
const GLOW = "#ffcf6b"
const SHADE = "#1e4a32"
const DARK_DOOR = "#1a1428"
const DAY_WINDOW = "#9ec4d0"

/** A hut with a tin roof (p2.js thHut): a lit one has a dark door and a glowing window. */
export function Hut(props: { x: number; y: number; scale: number; p: TeaPalette }): ReactNode {
  const { x, y, scale: s, p } = props
  const lit = p.lit
  return (
    <>
      <Fill
        d={rough(
          pts([x, y, x + HUT_SIDE * s, y, x + HUT_SIDE * s, y - HUT_WALL * s, x, y - HUT_WALL * s]),
          1.5,
          3
        )}
        fill={p.wall}
      />
      <Fill
        d={rough(
          pts([x - 14 * s, y - 68 * s, x + 60 * s, y - HUT_ROOF * s, x + 134 * s, y - 68 * s]),
          1.5,
          4
        )}
        fill={p.roof}
      />
      <Fill
        d={rough(
          pts([x + 16 * s, y, x + 16 * s, y - 44 * s, x + 44 * s, y - 44 * s, x + 44 * s, y]),
          1,
          5
        )}
        fill={lit ? DARK_DOOR : p.win}
      />
      <Fill
        d={rough(
          pts([
            x + 72 * s,
            y - 52 * s,
            x + 102 * s,
            y - 52 * s,
            x + 102 * s,
            y - 26 * s,
            x + 72 * s,
            y - 26 * s,
          ]),
          1,
          6
        )}
        fill={lit ? p.win : DAY_WINDOW}
      />
      {lit ? (
        <g data-part="hut-glow">
          <Fill d={blob(x + 87 * s, y - 39 * s, 50 * s, 44 * s, 3, 7)} fill={GLOW} opacity={0.18} />
        </g>
      ) : null}
    </>
  )
}

/** A tea plucker in a sari, side-on, the basket on her back (p2.js plucker). */
export function Plucker(props: {
  x: number
  y: number
  scale: number
  sari: string
  seed: number
}): ReactNode {
  const { x, y, scale, sari, seed } = props
  return (
    <g transform={at(x, y, scale)} data-part="plucker">
      <Fill d={wob(pts([-9, 0, -6, -30, 6, -30, 9, 0]), 1, seed)} fill={sari} />
      <Fill d={blob(0, -36, 5, 6, 0.4, seed + 1, 8)} fill="#6b4a2e" />
      <Fill d={rough(pts([-16, -34, -4, -34, -5, -14, -15, -14]), 0.8, seed + 2)} fill="#a8743c" />
      <Stroke d="M-6 -40L-10 -32" stroke="#5a3a22" width={1.6} />
    </g>
  )
}

/** The far hills' cloud shadows, clipped below the far ridge so the sky stays clear (p2.js). */
export function CloudShadows(props: {
  id: string
  top: number
  width: number
  height: number
  className: string
  jitter: number
  opacity: number
  shadows: readonly (readonly [number, number, number, number, number])[]
}): ReactNode {
  const { id, top, width, height, className, jitter, opacity, shadows } = props
  return (
    <>
      <clipPath id={id}>
        <rect x="0" y={top} width={width} height={height} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {shadows.map(([x, y, rx, ry, delay], k) => (
          <g
            key={k}
            className={className}
            data-mover="cloud-shadow"
            style={{ animationDelay: seconds(-delay) }}
          >
            <Fill d={blob(x, y, rx, ry, jitter, 500 + k, 16)} fill={SHADE} opacity={opacity} />
          </g>
        ))}
      </g>
    </>
  )
}
