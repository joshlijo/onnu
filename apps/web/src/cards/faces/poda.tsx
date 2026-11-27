import type { ReactNode } from "react"
import { BLUSH, Head, WHITE, lines, type FaceProps } from "./face-parts"

// D19 Poda: puffed cheeks, blowing a little card away (the mockup's "blow away").
export function PodaFace({ ink, tint }: FaceProps): ReactNode {
  return (
    <>
      <Head ink={ink} cx={38} cy={56} r={27} />
      <circle cx="30" cy="50" r="3.6" fill={ink} />
      <circle cx="46" cy="50" r="3.6" fill={ink} />
      <circle cx="22" cy="62" r="7" fill={BLUSH} />
      <circle cx="54" cy="62" r="7" fill={BLUSH} />
      <circle cx="62" cy="62" r="5" fill={WHITE} stroke={ink} strokeWidth="3.4" />
      <path d="M70 56q8-4 16 0M70 66q9 2 18-2M70 76q6 4 12 2" {...lines(ink, 3)} />
      <g transform="rotate(32 86 30)">
        <rect
          x="78"
          y="18"
          width="16"
          height="23"
          rx="4"
          fill={tint}
          stroke={ink}
          strokeWidth="3"
        />
      </g>
    </>
  )
}
