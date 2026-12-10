import type { ReactNode } from "react"
import { lines } from "./face-parts"

const CENTRE = { x: 77, y: 20 } as const
const RADIUS = 9
const SUN_FILL = "#ffbf3f"
const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const

// D184: the small smiling sun, top right, with clear space between it and the arch.
export function RainbowSun({ ink }: { ink: string }): ReactNode {
  return (
    <>
      {RAY_ANGLES.map((angle) => (
        <path
          key={angle}
          d="M77 7.5v-2.5"
          transform={`rotate(${String(angle)} ${String(CENTRE.x)} ${String(CENTRE.y)})`}
          {...lines(ink, 3)}
        />
      ))}
      <circle
        cx={CENTRE.x}
        cy={CENTRE.y}
        r={RADIUS}
        fill={SUN_FILL}
        stroke={ink}
        strokeWidth="3.2"
      />
      <path
        d="M72.5 18.8q2-2.5 4 0M77.5 18.8q2-2.5 4 0M73.8 22.8q3.2 3.2 6.4 0"
        {...lines(ink, 1.7)}
      />
    </>
  )
}
