import type { ReactNode } from "react"
import { WHITE, type FaceProps } from "./face-parts"

const ARCS: [radius: number, colour: string][] = [
  [38, "#ff6b6b"],
  [30, "#ffbf3f"],
  [22, "#37c28a"],
  [14, "#6a8bff"],
]
const CENTRE_X = 50
const BASE_Y = 66

function arc(radius: number): string {
  const from = String(CENTRE_X - radius)
  const to = String(CENTRE_X + radius)
  return `M${from} ${String(BASE_Y)}A${String(radius)} ${String(radius)} 0 0 1 ${to} ${String(BASE_Y)}`
}

function Cloud({
  ink,
  x,
  y,
  face,
}: {
  ink: string
  x: number
  y: number
  face: boolean
}): ReactNode {
  return (
    <>
      <g fill={WHITE} stroke={ink} strokeWidth="3.2">
        <circle cx={x - 8} cy={y + 2} r="8" />
        <circle cx={x + 8} cy={y + 2} r="8" />
        <circle cx={x} cy={y - 5} r="10" />
      </g>
      <rect x={x - 14} y={y - 2} width="28" height="10" fill={WHITE} />
      {face ? (
        <>
          <circle cx={x - 4} cy={y - 1} r="1.9" fill={ink} />
          <circle cx={x + 4} cy={y - 1} r="1.9" fill={ink} />
          <path
            d={`M${String(x - 3)} ${String(y + 3)}q3 3 6 0`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      ) : null}
    </>
  )
}

// D19 Rainbow da: a flat four-colour rainbow between two clouds. Solid bands, no gradient.
export function RainbowDaFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      {ARCS.map(([radius, colour]) => (
        <g key={radius} fill="none">
          <path d={arc(radius)} stroke={ink} strokeWidth="10" />
          <path d={arc(radius)} stroke={colour} strokeWidth="5" />
        </g>
      ))}
      <Cloud ink={ink} x={14} y={70} face />
      <Cloud ink={ink} x={86} y={70} face={false} />
    </>
  )
}
