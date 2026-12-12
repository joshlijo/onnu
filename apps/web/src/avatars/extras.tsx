// D230: what a mood adds around the face.
import type { ReactNode } from "react"
import { Dot, Fill, Line } from "./paint"

const MARK = "#3a2d57"
const HAT_PATH = "M32 34 L50 -2 L68 34 Q50 26 32 34 Z"
const CONFETTI = [
  { x: 12, y: 34, fill: "#d9534f" },
  { x: 88, y: 40, fill: "#e8b23a" },
  { x: 18, y: 16, fill: "#3f7c7a" },
  { x: 84, y: 18, fill: "#7a5b86" },
]

/** In head coordinates, so it sits on the head. */
export function PartyHat(): ReactNode {
  return (
    <g data-part="party-hat">
      <Fill d={HAT_PATH} fill="#d9534f" />
      <Line d="M40 19 l18 8 M45 9 l9 4" color="#f4e7c8" width={3} />
      <Dot x={50} y={-2} r={5} fill="#e8b23a" />
    </g>
  )
}

export function Confetti(): ReactNode {
  return CONFETTI.map(({ x, y, fill }) => (
    <path
      key={fill}
      d={`M${String(x)} ${String(y)}h6v4h-6Z`}
      fill={fill}
      transform={`rotate(30 ${String(x)} ${String(y)})`}
    />
  ))
}

export function Zs(): ReactNode {
  return (
    <g className="avatar-zs">
      <Line d="M76 38h8l-8 8h8 M83 27h6l-6 6h6" color={MARK} />
    </g>
  )
}

export function Sparks(): ReactNode {
  return <Line d="M10 34l7 4 M90 34l-7 4 M14 20l6 7 M86 20l-6 7" color={MARK} width={2.8} />
}

export function Tear({ x, y }: { x: number; y: number }): ReactNode {
  const d = `M${String(x)} ${String(y + 7)} q-6 9 0 13 q6 -4 0 -13 Z`
  return (
    <g className="avatar-tear">
      <Fill d={d} fill="#6fb0d6" />
    </g>
  )
}
