import type { ReactNode } from "react"
import { ChappalArt } from "./chappal-art"
import { lines, type FaceProps } from "./face-parts"

// D19 Addi venuma: a smirking chappal with a blue strap and a bold U-turn arrow (D185).
export function AddiVenumaFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      <path d="M85 76C101 54 98 18 70 13" {...lines(ink, 5.5)} />
      <path d="M60 12L73 4L73 22Z" fill={ink} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <g transform="translate(-4 0) rotate(-14 52 55) scale(.88)">
        <ChappalArt ink={ink} />
      </g>
    </>
  )
}
