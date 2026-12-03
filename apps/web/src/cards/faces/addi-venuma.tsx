import type { ReactNode } from "react"
import { ChappalArt } from "./chappal-art"
import { lines, type FaceProps } from "./face-parts"

// D19 Addi venuma: a smirking chappal with a blue strap and a bounce-back arrow.
export function AddiVenumaFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      <g {...lines(ink, 3.4)} strokeLinejoin="round">
        <path d="M88 70A40 40 0 0 0 76 14" strokeDasharray="5 7" />
        <path d="M70 12l8 1-2 8" />
      </g>
      <g transform="translate(-4 0) rotate(-14 52 55) scale(.88)">
        <ChappalArt ink={ink} />
      </g>
    </>
  )
}
