import type { ReactNode } from "react"
import { BLUSH, lines } from "./face-parts"

const SOLE =
  "M52 12C70 12 78 28 76 46 74 60 68 66 68 80 68 92 60 98 52 98 44 98 36 92 36 80 36 66 30 60 28 46 26 28 34 12 52 12z"
const STRAP = "M31 54Q42 36 52 26Q62 36 73 54"
const SOLE_PINK = "#ffd9e0"
const STRAP_BLUE = "#6a8bff"

// The Addi venuma chappal in a 100-wide box, shared by the card face and the turn marker (D103).
export function ChappalArt({ ink }: { ink: string }): ReactNode {
  return (
    <>
      {/* A hard offset copy of the sole: the flat lip, never a blurred shadow (D18). */}
      <path d={SOLE} fill={ink} transform="translate(3 4)" />
      <path d={SOLE} fill={SOLE_PINK} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d={STRAP} {...lines(ink, 9)} strokeLinejoin="round" />
      <path d={STRAP} {...lines(STRAP_BLUE, 4)} strokeLinejoin="round" />
      <circle cx="52" cy="26" r="3.4" fill={ink} />
      <path d="M41 70h8M56 68h8M46 80q7 4 13-3" {...lines(ink, 3.4)} />
      <ellipse cx="40" cy="76" rx="4" ry="2.4" fill={BLUSH} />
    </>
  )
}
