import type { ReactNode } from "react"
import { BLUSH, lines, type FaceProps } from "./face-parts"

const SOLE =
  "M52 12C70 12 78 28 76 46 74 60 68 66 68 80 68 92 60 98 52 98 44 98 36 92 36 80 36 66 30 60 28 46 26 28 34 12 52 12z"
const STRAP = "M31 54Q42 36 52 26Q62 36 73 54"
const SOLE_PINK = "#ffd9e0"
const STRAP_BLUE = "#6a8bff"

// D19 Addi venuma: a smirking chappal with a blue strap and a bounce-back arrow.
export function AddiVenumaFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      <g {...lines(ink, 3.4)} strokeLinejoin="round">
        <path d="M88 70A40 40 0 0 0 76 14" strokeDasharray="5 7" />
        <path d="M70 12l8 1-2 8" />
      </g>
      <g transform="translate(-4 0) rotate(-14 52 55) scale(.88)">
        {/* A hard offset copy of the sole: the flat lip, never a blurred shadow (D18). */}
        <path d={SOLE} fill={ink} transform="translate(3 4)" />
        <path d={SOLE} fill={SOLE_PINK} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
        <path d={STRAP} {...lines(ink, 9)} strokeLinejoin="round" />
        <path d={STRAP} {...lines(STRAP_BLUE, 4)} strokeLinejoin="round" />
        <circle cx="52" cy="26" r="3.4" fill={ink} />
        <path d="M41 70h8M56 68h8M46 80q7 4 13-3" {...lines(ink, 3.4)} />
        <ellipse cx="40" cy="76" rx="4" ry="2.4" fill={BLUSH} />
      </g>
    </>
  )
}
