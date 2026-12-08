import type { ReactNode } from "react"
import { seconds } from "../draw/paint"

// The oil lamps along the wall: every third one flickers (p3.js, temple-tall-four.js).

const LAMP = "#ffcf6b"
const FLICKER_PERIOD = 3
const DELAY_PER_LAMP = 0.37

export function LampRow(props: {
  count: number
  from: number
  step: number
  y: number
  radius: number
}): ReactNode {
  const { count, from, step, y, radius } = props
  return (
    <g fill={LAMP}>
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i}
          className={i % 3 ? undefined : "place-twinkle"}
          data-mover={i % 3 ? undefined : "lamp"}
          style={{ animationDelay: seconds(-((i * DELAY_PER_LAMP) % FLICKER_PERIOD)) }}
          cx={from + i * step}
          cy={y + (i % 2) * 6}
          r={radius}
        />
      ))}
    </g>
  )
}
