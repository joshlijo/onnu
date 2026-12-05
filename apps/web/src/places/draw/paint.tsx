import type { CSSProperties, ReactNode } from "react"
import { wob, type Point } from "./paths"

// D127: the mockups' P (a filled path) and S (a stroked path) as React elements, with the same
// round caps and joins, so a ported scene renders the same SVG as the approved page.

/** Inline style that may also set CSS custom properties, such as a mover's start and end. */
export type MoverStyle = CSSProperties & Partial<Record<`--${string}`, string>>

type PaintProps = {
  d: string
  opacity?: number | undefined
  transform?: string | undefined
  className?: string | undefined
  style?: MoverStyle | undefined
  "data-mover"?: string | undefined
}

export function Fill({ fill, ...rest }: PaintProps & { fill: string }): ReactNode {
  return <path fill={fill} {...rest} />
}

export function Stroke({
  stroke,
  width,
  dash,
  ...rest
}: PaintProps & { stroke: string; width: number; dash?: string }): ReactNode {
  return (
    <path
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash}
      {...rest}
    />
  )
}

/** g.js gBand: a wobbly band of colour across the scene. */
export function Band({
  points,
  fill,
  seed,
  jitter = 6,
  opacity,
}: {
  points: readonly Point[]
  fill: string
  seed: number
  jitter?: number
  opacity?: number
}): ReactNode {
  return <Fill d={wob(points, jitter, seed)} fill={fill} opacity={opacity} />
}

/** g.js gClip: draws the children only inside the path. The clip id is `${id}c`, as in g.js. */
export function Clip({
  id,
  d,
  children,
}: {
  id: string
  d: string
  children: ReactNode
}): ReactNode {
  return (
    <>
      <clipPath id={`${id}c`}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>{children}</g>
    </>
  )
}

/** The mockups' `translate(x,y) scale(s)`, written the same way. */
export function at(x: number, y: number, scale?: number, scaleY?: number): string {
  const move = `translate(${String(x)},${String(y)})`
  if (scale === undefined) return move
  const size = scaleY === undefined ? String(scale) : `${String(scale)},${String(scaleY)}`
  return `${move} scale(${size})`
}

/** A number of seconds, for an animation duration or delay. */
export const seconds = (n: number | string): string => `${String(n)}s`

/** A path or transform written like the mockups' template strings: `path\`M${x} ${y}\``. */
export function path(
  strings: TemplateStringsArray,
  ...values: readonly (number | string)[]
): string {
  return strings.reduce((out, text, i) => out + text + String(values[i] ?? ""), "")
}
