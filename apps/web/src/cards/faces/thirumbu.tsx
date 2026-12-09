import type { ReactNode } from "react"
import { BLUSH, Head, lines, type FaceProps } from "./face-parts"

// D19 Thirumbu: eyes shut, arrows circling round.
export function ThirumbuFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      <g {...lines(ink, 4)} strokeLinejoin="round">
        <path d="M18 40A34 34 0 0 1 76 26" />
        <path d="M68 18l9 8-11 4" />
        <path d="M82 70A34 34 0 0 1 24 84" />
        <path d="M32 92l-9-8 11-4" />
      </g>
      <Head ink={ink} cx={50} cy={56} r={23} />
      <path d="M38 53q5 4 9 0M53 53q5 4 9 0M43 67q7-6 14 0" {...lines(ink, 3.4)} />
      <ellipse cx="36" cy="61" rx="4.5" ry="2.8" fill={BLUSH} />
      <ellipse cx="64" cy="61" rx="4.5" ry="2.8" fill={BLUSH} />
    </>
  )
}
