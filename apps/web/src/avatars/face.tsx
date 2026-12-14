// D229: eyes and mouths. Every `side` is -1 for the left eye and 1 for the right.
import type { ReactNode } from "react"
import { CREAM, DARK, Dot, Fill, Line, LIP, PINK, WHITE } from "./paint"

const OPEN_MOUTH = "#8a3f48"
const DEEP_MOUTH = "#6b2b30"

type At = { x: number; y: number }
type Side = At & { side: -1 | 1 }

export function BigEye({ x, y, children }: At & { children?: ReactNode }): ReactNode {
  return (
    <g className="avatar-blink">
      <Dot x={x} y={y} r={6.6} fill={DARK} />
      <Dot x={x + 2.2} y={y - 2.4} r={2.3} fill={WHITE} />
      <Dot x={x - 2.4} y={y + 2.6} r={1.1} fill={WHITE} />
      {children}
    </g>
  )
}

export function UpEye({ x, y, color = DARK }: At & { color?: string }): ReactNode {
  const d = `M${String(x - 6.5)} ${String(y + 2)} q6.5 -9 13 0`
  return <Line d={d} color={color} width={3.2} />
}

export function DownEye({ x, y, color }: At & { color: string }): ReactNode {
  const d = `M${String(x - 6.5)} ${String(y)} q6.5 7 13 0`
  return <Line d={d} color={color} width={3.2} />
}

export function SqueezedEye({ x, y, side, color }: Side & { color: string }): ReactNode {
  const d = `M${String(x - 6 * side)} ${String(y - 5)} L${String(x + 5 * side)} ${String(y)} L${String(x - 6 * side)} ${String(y + 5)}`
  return <Line d={d} color={color} width={3} />
}

/** Wide open and straight ahead, light on a dark patch. */
export function UpwardOpenEye({ x, y }: At): ReactNode {
  return (
    <g className="avatar-blink">
      <Dot x={x} y={y} r={5.6} fill={CREAM} />
      <Dot x={x + 1} y={y + 1} r={3.6} fill={DARK} />
      <Dot x={x + 2.4} y={y - 0.6} r={1.3} fill={WHITE} />
    </g>
  )
}

/** Looking up, light on a dark patch. */
export function UpwardEye({ x, y }: At): ReactNode {
  return (
    <g className="avatar-blink">
      <Dot x={x} y={y} r={6.6} fill={CREAM} />
      <Dot x={x + 2.2} y={y - 2.2} r={3.6} fill={DARK} />
      <Dot x={x + 3.4} y={y - 3.6} r={1.3} fill={WHITE} />
    </g>
  )
}

export function TallEye({ x, y }: At): ReactNode {
  return (
    <g className="avatar-blink">
      <ellipse cx={x} cy={y} rx="4.4" ry="7" fill={DARK} />
      <Dot x={x + 1.3} y={y - 3} r={1.9} fill={WHITE} />
    </g>
  )
}

export function AmberEye({ x, y }: At): ReactNode {
  return (
    <g className="avatar-blink">
      <Dot x={x} y={y} r={10} fill="#e09a3a" />
      <Dot x={x} y={y} r={6.2} fill={DARK} />
      <Dot x={x + 2.2} y={y - 2.4} r={2.2} fill={WHITE} />
    </g>
  )
}

export function SlitEye({ x, y }: At): ReactNode {
  return (
    <g className="avatar-blink">
      <Dot x={x} y={y} r={7.6} fill="#e9b93a" />
      <ellipse cx={x} cy={y} rx="6" ry="3.6" fill={DARK} />
      <Dot x={x + 2.4} y={y - 1.4} r={1.5} fill={WHITE} />
    </g>
  )
}

export function AlmondEye({ x, y, side }: Side): ReactNode {
  const at = (n: number): string => String(n * side)
  const d =
    `M${String(x - 8 * side)} ${String(y + 3)} q${at(3)} -11 ${at(11)} -9 ` +
    `q${at(6)} 0 ${at(6)} -4 q${at(1)} 15 ${at(-9)} 15 q${at(-6)} 1 ${at(-8)} -2 Z`
  return (
    <g className="avatar-blink">
      <Fill d={d} fill={DARK} />
      <Dot x={x + 2.4} y={y - 2} r={2.1} fill={WHITE} />
    </g>
  )
}

export function LashEye({ x, y, side }: Side): ReactNode {
  const d =
    `M${String(x + 5.5 * side)} ${String(y - 4)} l${String(5 * side)} -4 ` +
    `M${String(x + 6.8 * side)} ${String(y)} l${String(6 * side)} -1.5`
  // The lashes are inside the eye, so they blink with it.
  return (
    <BigEye x={x} y={y}>
      <Line d={d} width={2} />
    </BigEye>
  )
}

export function Smile({ x, y }: At): ReactNode {
  const d = `M${String(x - 9)} ${String(y - 2)} q4.5 6 9 0 q4.5 6 9 0`
  return <Line d={d} color={LIP} />
}

export function WideMouth({ x, y }: At): ReactNode {
  return (
    <>
      <Fill d={`M${String(x - 9)} ${String(y - 3)} q9 17 18 0 Z`} fill={OPEN_MOUTH} />
      <ellipse cx={x} cy={y + 3.5} rx="4" ry="2.4" fill={PINK} />
    </>
  )
}

/** A smile with the tongue out to one side. */
export function Blep({ x, y }: At): ReactNode {
  return (
    <>
      <Smile x={x} y={y} />
      <ellipse cx={x + 6} cy={y + 1.5} rx="3.6" ry="3.8" fill={PINK} />
    </>
  )
}

function Tooth({ x, y }: At): ReactNode {
  return (
    <path
      d={`M${String(x)} ${String(y)} h5 v4 q0 2 -2 2 h-1 q-2 0 -2 -2 Z`}
      fill="#fdfaf4"
      stroke="#c9b9a6"
      strokeWidth="0.7"
    />
  )
}

/** An open smile with two front teeth. */
export function ToothySmile({ x, y }: At): ReactNode {
  const d = `M${String(x - 8)} ${String(y - 3)} q8 2 16 0 q-1 10 -8 10 q-7 0 -8 -10 Z`
  return (
    <>
      <Fill d={d} fill={DEEP_MOUTH} />
      <Tooth x={x - 5.2} y={y - 0.5} />
      <Tooth x={x + 0.2} y={y - 0.5} />
    </>
  )
}
