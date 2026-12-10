import type { ReactNode } from "react"
import { BLUSH, Head, lines, type FaceProps } from "./face-parts"

// D19 Thirumbu: eyes shut, arrows circling round.
export function ThirumbuFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      <g {...lines(ink, 4)} strokeLinejoin="round">
        <path d="M18 40A34 34 0 0 1 76 26" />
        <path d="M82 70A34 34 0 0 1 24 84" />
      </g>
      <g fill={ink} stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M80 30.4L65.4 26.2L77.2 15.4Z" />
        <path d="M20 79.6L34.6 83.8L22.8 94.6Z" />
      </g>
      <Head ink={ink} cx={50} cy={56} r={23} />
      <path d="M38 53q5 4 9 0M53 53q5 4 9 0M43 67q7-6 14 0" {...lines(ink, 3.4)} />
      <ellipse cx="36" cy="61" rx="4.5" ry="2.8" fill={BLUSH} />
      <ellipse cx="64" cy="61" rx="4.5" ry="2.8" fill={BLUSH} />
    </>
  )
}
