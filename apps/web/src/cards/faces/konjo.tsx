import type { ReactNode } from "react"
import { BLUSH, Head, lines, type FaceProps } from "./face-parts"

// D19 Konjo: smug face holding two small cards.
export function KonjoFace({ ink, tint }: FaceProps): ReactNode {
  return (
    <>
      <g transform="rotate(-16 30 40)">
        <rect
          x="12"
          y="12"
          width="32"
          height="44"
          rx="7"
          fill={tint}
          stroke={ink}
          strokeWidth="3.5"
        />
      </g>
      <g transform="rotate(4 46 36)">
        <rect
          x="30"
          y="10"
          width="32"
          height="44"
          rx="7"
          fill={tint}
          stroke={ink}
          strokeWidth="3.5"
        />
        <text x="46" y="38" textAnchor="middle" fontSize="17" fill={ink}>
          +2
        </text>
      </g>
      <Head ink={ink} cx={64} cy={68} r={22} />
      <path d="M54 64q4-5 8 0M67 64q4-5 8 0M57 74q7 6 14 0" {...lines(ink, 3.4)} />
      <ellipse cx="51" cy="72" rx="4" ry="2.6" fill={BLUSH} />
      <ellipse cx="77" cy="72" rx="4" ry="2.6" fill={BLUSH} />
    </>
  )
}
