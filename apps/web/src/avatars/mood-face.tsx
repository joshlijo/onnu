// D230: the four faces that replace the resting one. The animals share them and differ only in
// where the features sit.
import type { ReactNode } from "react"
import { Tear } from "./extras"
import { BigEye, DownEye, SqueezedEye, UpEye, UpwardOpenEye, WideMouth } from "./face"
import type { Mood } from "./mood"
import { DARK, Line } from "./paint"

const LIP = "#4a2c24"
const CREAM = "#f7f1e6"

export type FacePlan = {
  /** The two eyes' centres and their height. */
  eyes: readonly [number, number]
  y: number
  mouth: { x: number; y: number }
  nose: ReactNode
  blush: ReactNode
  /** Eyes on dark patches are drawn light. */
  dark?: boolean
}

export type MoodFace = (mood: Exclude<Mood, "waiting">) => ReactNode

export function moodFaces({ eyes, y, mouth, nose, blush, dark = false }: FacePlan): MoodFace {
  const [left, right] = eyes
  const color = dark ? CREAM : DARK
  const Open = dark ? UpwardOpenEye : BigEye
  const brows = `M${String(left - 6)} ${String(y - 11)} q6 -5 12 0 M${String(right - 6)} ${String(y - 11)} q6 -5 12 0`
  const frown = `M${String(mouth.x - 8)} ${String(mouth.y + 4)} q8 -9 16 0`
  const faces: Record<Exclude<Mood, "waiting">, () => ReactNode> = {
    eager: () => (
      <>
        <Open x={left} y={y} />
        <Open x={right} y={y} />
        <Line d={brows} color={color} width={2.2} />
        <WideMouth x={mouth.x} y={mouth.y} />
      </>
    ),
    crying: () => (
      <>
        <SqueezedEye x={left} y={y} side={1} color={color} />
        <SqueezedEye x={right} y={y} side={-1} color={color} />
        <Line d={frown} color={LIP} width={2.6} />
        <Tear x={left} y={y} />
        <Tear x={right} y={y} />
      </>
    ),
    asleep: () => (
      <>
        <DownEye x={left} y={y} color={color} />
        <DownEye x={right} y={y} color={color} />
        <ellipse cx={mouth.x} cy={mouth.y + 2} rx="3.5" ry="4" fill={LIP} />
      </>
    ),
    party: () => (
      <>
        <UpEye x={left} y={y} color={color} />
        <UpEye x={right} y={y} color={color} />
        <WideMouth x={mouth.x} y={mouth.y} />
      </>
    ),
  }
  return (mood) => (
    <>
      {nose}
      <g data-part="face">{faces[mood]()}</g>
      {blush}
    </>
  )
}
