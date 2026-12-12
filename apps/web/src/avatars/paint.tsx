// D235: the pieces all eight characters share, painted flat.
import type { ReactNode } from "react"
import { discPath, grain, outline } from "./outline"

export const DARK = "#2c2038"
export const WHITE = "#ffffff"
export const PINK = "#e8766f"
export const INK = "#3a2d57"
export const LIP = "#4a2c24"
export const CREAM = "#f7f1e6"

export const DISC_PATH = discPath(11)
const LIGHT_GRAIN = grain(21)
const DARK_GRAIN = grain(34)

const BODY_PATH = outline(
  [18, 108],
  [
    [18, 77, 33, 70, 50, 70],
    [67, 70, 82, 77, 82, 108],
  ],
  41
)
const BODY_SHADE_PATH = outline(
  [50, 70],
  [
    [67, 70, 82, 77, 82, 108],
    [62, 108],
    [66, 90, 62, 76, 50, 70],
  ],
  42
)

export function Fill({ d, fill, turn }: { d: string; fill: string; turn?: string }): ReactNode {
  return <path d={d} fill={fill} transform={turn} />
}

export function Line({
  d,
  color = DARK,
  width = 2.4,
}: {
  d: string
  color?: string
  width?: number
}): ReactNode {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  )
}

export function Dot({
  x,
  y,
  r,
  fill,
}: {
  x: number
  y: number
  r: number
  fill: string
}): ReactNode {
  return <circle cx={x} cy={y} r={r} fill={fill} />
}

export function Body({ shirt }: { shirt: readonly [string, string] }): ReactNode {
  return (
    <>
      <Fill d={BODY_PATH} fill={shirt[0]} />
      <Fill d={BODY_SHADE_PATH} fill={shirt[1]} />
    </>
  )
}

export function Grain(): ReactNode {
  return (
    <g fill="none" strokeWidth="0.9" strokeLinecap="round">
      <path d={LIGHT_GRAIN} stroke={WHITE} strokeOpacity="0.1" />
      <path d={DARK_GRAIN} stroke={DARK} strokeOpacity="0.07" />
    </g>
  )
}

export function Blush({ y }: { y: number }): ReactNode {
  return (
    <g fill={PINK} opacity="0.45">
      <ellipse cx="24" cy={y} rx="6.5" ry="4" />
      <ellipse cx="76" cy={y} rx="6.5" ry="4" />
    </g>
  )
}
