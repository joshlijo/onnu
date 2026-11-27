import type { ReactNode } from "react"
import { BLUSH, Head, WHITE, lines, type FaceProps } from "./face-parts"

const BOX = "#fff0cc"
const RIBBON = "#ff8fa3"

// D19 Neraiya: innocent smile, holding a gift with a +4 tag (the mockup's "gift").
export function NeraiyaFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      <Head ink={ink} cx={50} cy={30} r={21} />
      <path d="M38 28h9M53 28h9M39 28q4 4 8 0M54 28q4 4 8 0M44 38q6 5 12 0" {...lines(ink, 3.2)} />
      <ellipse cx="36" cy="35" rx="4" ry="2.4" fill={BLUSH} />
      <ellipse cx="64" cy="35" rx="4" ry="2.4" fill={BLUSH} />
      <rect x="24" y="54" width="52" height="38" rx="6" fill={BOX} stroke={ink} strokeWidth="3.4" />
      <rect x="46" y="54" width="8" height="38" fill={RIBBON} stroke={ink} strokeWidth="3" />
      <path
        d="M50 54c-10-12-20-4-12 0zM50 54c10-12 20-4 12 0z"
        fill={RIBBON}
        stroke={ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g transform="rotate(-12 80 76)">
        <rect
          x="70"
          y="68"
          width="22"
          height="14"
          rx="3"
          fill={WHITE}
          stroke={ink}
          strokeWidth="2.6"
        />
        <text x="81" y="79" textAnchor="middle" fontSize="10" fill={ink}>
          +4
        </text>
      </g>
    </>
  )
}
