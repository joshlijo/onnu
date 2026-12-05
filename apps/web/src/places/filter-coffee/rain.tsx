import type { ReactNode } from "react"
import { path, Stroke } from "../draw/paint"
import { marks, rng } from "../draw/paths"

// The evening's slow soft rain and the rings it makes on the puddles (coffee.js).

const RAIN_ANGLE = 1.816

/** coffee.js rainLayer: a 200 by 800 tile of streaks sliding one tile along the fall line. */
function RainLayer(props: {
  id: string
  colour: string
  count: number
  length: number
  width: number
  opacity: number
  duration: number
  seed: number
}): ReactNode {
  const { id, colour, count, length, width, opacity, duration, seed } = props
  return (
    <>
      <pattern id={id} width="200" height="800" patternUnits="userSpaceOnUse">
        <Stroke
          d={marks(0, 0, 200, 800, count, seed, length, RAIN_ANGLE, 0.02)}
          stroke={colour}
          width={width}
          opacity={opacity}
        />
      </pattern>
      <g
        className="coffee-rain"
        data-mover="rain"
        style={{ animationDuration: path`${duration}s` }}
      >
        <rect x="0" y="-800" width="2000" height="1700" fill={`url(#${id})`} />
      </g>
    </>
  )
}

/** Slow soft rain: two layers at different speeds. */
export function Rain({ sceneId, colour }: { sceneId: string; colour: string }): ReactNode {
  return (
    <>
      <RainLayer
        id={`${sceneId}r1`}
        colour={colour}
        count={10}
        length={46}
        width={1.6}
        opacity={0.35}
        duration={7}
        seed={77}
      />
      <RainLayer
        id={`${sceneId}r2`}
        colour={colour}
        count={7}
        length={70}
        width={2.2}
        opacity={0.55}
        duration={4.6}
        seed={78}
      />
    </>
  )
}

/** Rings spreading on the puddles. */
export function Ripples({ seed, y0, y1 }: { seed: number; y0: number; y1: number }): ReactNode {
  const next = rng(seed)
  return Array.from({ length: 9 }, (_, i) => {
    const x = 120 + next() * 1360
    const y = y0 + next() * (y1 - y0)
    const delay = (next() * 3.2).toFixed(1)
    return (
      <ellipse
        key={i}
        className="coffee-ripple"
        data-mover="ripple"
        style={{ animationDelay: path`-${delay}s` }}
        cx={Math.round(x * 10) / 10}
        cy={Math.round(y * 10) / 10}
        rx="26"
        ry="5"
        fill="none"
        stroke="#d8d4ec"
        strokeWidth="2"
      />
    )
  })
}
