import type { ReactNode } from "react"
import { Glow } from "../draw/glow"
import { at, Fill, path, Stroke } from "../draw/paint"
import { blob, pts, rng, rough, wob } from "../draw/paths"

// The window the evening rain is seen through (a.js, a2.js, coffee.js).

export const WINDOW = pts([
  170, 70, 800, 58, 1430, 72, 1442, 350, 1436, 650, 800, 660, 160, 654, 154, 360,
])
export const WINDOW_EDGE = rough(WINDOW, 3, 3)

/** a2.js a2Frame: the painted wooden frame. */
export function WindowFrame({
  colour,
  highlight,
}: {
  colour: string
  highlight: string
}): ReactNode {
  return (
    <>
      <Stroke d={WINDOW_EDGE} stroke={colour} width={30} />
      <Stroke d={WINDOW_EDGE} stroke={highlight} width={8} dash="90 40 30 60" />
    </>
  )
}

/** a.js aJasmine: a jasmine string hanging from the frame. */
export function Jasmine({
  x,
  y,
  flower,
  leaf,
}: {
  x: number
  y: number
  flower: string
  leaf: string
}): ReactNode {
  return (
    <>
      <Stroke d={path`M${x} ${y}q8 70 -4 150`} stroke={leaf} width={3} />
      {Array.from({ length: 8 }, (_, i) => (
        <Fill
          key={i}
          d={blob(x + (i % 2 ? 5 : -3), y + 12 + i * 18, 7, 5, 1, 40 + i)}
          fill={flower}
        />
      ))}
    </>
  )
}

/** a2.js a2Ledge: the sill the tumblers stand on, and the wall below. */
export function Ledge(props: {
  top: string
  face: string
  wall: string
  lit: string
  litOpacity: number
}): ReactNode {
  const { top, face, wall, lit, litOpacity } = props
  return (
    <>
      <Fill d={rough(pts([0, 642, 1600, 636, 1600, 716, 0, 722]), 2, 12)} fill={face} />
      <Fill d={rough(pts([0, 636, 1600, 630, 1600, 652, 0, 658]), 2, 13)} fill={top} />
      <Fill
        d={rough(pts([160, 640, 860, 634, 960, 652, 220, 660]), 2, 50)}
        fill={lit}
        opacity={litOpacity}
      />
      <rect y="722" width="1600" height="178" fill={wall} opacity=".5" />
    </>
  )
}

type LampPlace = { x: number; y: number; scale: number }

/** The oil lamp without its flame: the brass and its still glow. */
export function OilLampBody({ x, y, scale }: LampPlace): ReactNode {
  return (
    <g transform={at(x, y, scale)}>
      <Glow x={0} y={-30} rx={40} ry={46} fill="#ffcf6b" opacity={0.25} />
      <Glow x={0} y={-30} rx={80} ry={90} fill="#ffcf6b" opacity={0.11} />
      <Fill d={wob(pts([-20, 0, 20, 0, 12, -26, -12, -26]), 1.5, 5)} fill="#c8923a" />
      <Fill d={blob(0, -30, 26, 9, 1, 6)} fill="#d9a84a" />
      <Fill d={wob(pts([-4, -34, 4, -34, 3, -40, -3, -40]), 0.5, 7)} fill="#8a5a2a" />
    </g>
  )
}

/** The oil lamp's flickering flame, apart from it so that it can stay out of a filter (D281). */
export function OilLampFlame({ x, y, scale }: LampPlace): ReactNode {
  return (
    <g transform={at(x, y, scale)}>
      <g className="place-flick" data-mover="flame">
        <Fill d="M0 -42q-9 -16 0 -34q9 18 0 34z" fill="#ffd36b" />
        <Fill d="M0 -42q-4 -8 0 -18q4 10 0 18z" fill="#fff3c4" />
      </g>
    </g>
  )
}

/** a2.js a2Lamp: a brass oil lamp, its flame flickering. */
export function OilLamp(place: LampPlace): ReactNode {
  return (
    <>
      <OilLampBody {...place} />
      <OilLampFlame {...place} />
    </>
  )
}

const CURTAIN_STRIPS = 9
const CURTAIN_X = 1398
const STRIP_W = 22

/** a.js aCurtainLive: a curtain whose pleats sway, each at its own pace. */
export function Curtain(props: {
  fill: string
  pleat: string
  back: string
  top: string
  seed: number
}): ReactNode {
  const { fill, pleat, back, top, seed } = props
  const next = rng(seed)
  const strips = Array.from({ length: CURTAIN_STRIPS }, (_, i) => {
    const x = CURTAIN_X + i * STRIP_W * 0.98
    const hem = 640 + next() * 22
    const duration = (3.2 + next() * 2.2).toFixed(2)
    const delay = (-next() * 5).toFixed(2)
    return (
      <g
        key={i}
        className="place-pleat"
        data-mover="curtain"
        style={{ animationDuration: path`${duration}s`, animationDelay: path`${delay}s` }}
      >
        <Fill
          d={rough(
            pts([
              x,
              62,
              x + STRIP_W + 3,
              60,
              x + STRIP_W + 3,
              hem,
              x + STRIP_W * 0.5,
              hem + 9,
              x,
              hem,
            ]),
            1.2,
            seed + i
          )}
          fill={i % 2 ? pleat : fill}
        />
        {i % 2 ? null : (
          <Stroke
            d={path`M${x + STRIP_W * 0.55} 90L${x + STRIP_W * 0.5} ${hem - 30}`}
            stroke="#fff"
            width={3}
            opacity={0.12}
          />
        )}
      </g>
    )
  })
  return (
    <>
      <path d={rough(pts([1396, 60, 1592, 56, 1596, 660, 1396, 660]), 2, seed)} fill={back} />
      {strips}
      <Fill d={rough(pts([1394, 56, 1594, 52, 1594, 82, 1394, 86]), 1, seed + 30)} fill={top} />
    </>
  )
}
