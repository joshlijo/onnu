import type { ReactNode } from "react"
import { BLUSH, Head, WHITE, lines, type FaceProps } from "./face-parts"

const WALL = "#efe3cf"
const SWEAT = "#bfe3ff"
const FINGERTIP_ROWS = [68, 78, 88] as const

function Eye({ ink, x, y }: { ink: string; x: number; y: number }): ReactNode {
  return (
    <>
      <ellipse cx={x} cy={y} rx="6.4" ry="5.8" fill={WHITE} stroke={ink} strokeWidth="2.6" />
      <circle cx={x + 3} cy={y + 0.4} r="3.3" fill={ink} />
    </>
  )
}

function Fingertip({ ink, y }: { ink: string; y: number }): ReactNode {
  return (
    <>
      <rect x="38" y={y} width="18" height="9" rx="4.5" fill={WHITE} stroke={ink} strokeWidth="3" />
      <path d={`M50 ${String(y + 2.6)}q2.4 1.8 0 3.8`} {...lines(ink, 1.8)} />
    </>
  )
}

// D19, D158 Unmaiya?: the doubter peeking round a wall edge, eyes sliding sideways, lips pressed,
// one brow raised, three fingertips on the wall (docs/mockups/cards/unmaiya-faces-4.html).
export function UnmaiyaFace({ ink }: FaceProps): ReactNode {
  return (
    <>
      <Head ink={ink} cx={60} cy={46} r={25} />
      <Eye ink={ink} x={52} y={44} />
      <Eye ink={ink} x={70} y={44} />
      <path d="M47 34h11M62 33q5-6 10-2" {...lines(ink, 3)} />
      <circle cx="64" cy="60" r="3.2" {...lines(ink, 3)} />
      <circle cx="51" cy="55" r="3.2" fill={BLUSH} />
      <circle cx="76" cy="55" r="3.2" fill={BLUSH} />
      <path
        d="M80 22q-5 8 0 11q5-3 0-11z"
        fill={SWEAT}
        stroke={ink}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <rect x="6" y="12" width="38" height="96" rx="6" fill={WALL} stroke={ink} strokeWidth="4" />
      <path d="M36 20v70" stroke={WHITE} strokeWidth="3" strokeLinecap="round" opacity=".7" />
      {FINGERTIP_ROWS.map((y) => (
        <Fingertip key={y} ink={ink} y={y} />
      ))}
      <text x="90" y="20" textAnchor="middle" fontSize="18" fill="var(--cink)">
        ?
      </text>
    </>
  )
}
