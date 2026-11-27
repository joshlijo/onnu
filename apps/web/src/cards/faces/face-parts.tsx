import type { ReactNode } from "react"

// Shared by the D19 faces, ported from the mockup's `head` helper and its blush colour.
export const BLUSH = "#ffb8c6"
export const WHITE = "#ffffff"

export type FaceProps = { ink: string; tint: string }

type HeadProps = { ink: string; cx: number; cy: number; r: number; fill?: string }

export function Head({ ink, cx, cy, r, fill = WHITE }: HeadProps): ReactNode {
  return <circle cx={cx} cy={cy} r={r} fill={fill} stroke={ink} strokeWidth="4" />
}

export function lines(ink: string, width: number) {
  return { fill: "none", stroke: ink, strokeWidth: width, strokeLinecap: "round" } as const
}
