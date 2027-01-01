import type { ReactNode } from "react"
import { BLUSH, Head, WHITE, lines, type FaceProps } from "./face-parts"

const TONGUE = "#ff8fa3"
const SACK = "#efe3cf"
const SACK_SCALE = 0.82
const HEAD_RADIUS = 27
// Everything on the head is drawn around its centre, then placed and tilted together.
const HEAD_PLACE = "translate(48 62) rotate(-12)"
// The cards poking out of the sack, each turned around its own centre.
const SACK_CARDS = [
  { cx: 16, cy: -6, turn: -24, fill: WHITE },
  { cx: 26, cy: -9, turn: 4, fill: SACK },
  { cx: 36, cy: -5, turn: 28, fill: WHITE },
] as const
const SACK_CARD = { width: 13, height: 18, rx: 2.6 } as const

type InkProps = { ink: string }

function SackOfCards({ ink }: InkProps): ReactNode {
  return (
    <g transform={`translate(58 21) scale(${String(SACK_SCALE)})`}>
      {SACK_CARDS.map(({ cx, cy, turn, fill }) => (
        <rect
          key={cx}
          {...SACK_CARD}
          x={cx - SACK_CARD.width / 2}
          y={cy - SACK_CARD.height / 2}
          fill={fill}
          stroke={ink}
          strokeWidth="3"
          transform={`rotate(${String(turn)} ${String(cx)} ${String(cy)})`}
        />
      ))}
      <path
        d="M12 6Q-6 22 4 40Q20 54 42 44Q56 30 38 6Z"
        fill={SACK}
        stroke={ink}
        strokeWidth={3.4 / SACK_SCALE}
        strokeLinejoin="round"
      />
      <path d="M10 7Q25 13 40 7" {...lines(ink, 3.4 / SACK_SCALE)} />
      <path d="M44 24q-2 6-6 9" {...lines(ink, 2.4 / SACK_SCALE)} />
    </g>
  )
}

// Drawn before the head, so the knot tucks in behind it.
function MaskTails({ ink }: InkProps): ReactNode {
  return (
    <>
      <path
        d="M-26.9 -7.5q-4.1-4.1-8.2-1t-9.2 0M-26.9 -3.3q-4.1-3.1-8.2 0t-8.2 1"
        {...lines(ink, 4)}
      />
      <circle cx="-25.9" cy="-5.4" r="3.7" fill={ink} />
      <path d="M-42.3 7.9h6.2M-39.2 14.1h5.1" {...lines(ink, 2.4)} />
    </>
  )
}

// The left eye looks sideways through its hole; the right one winks. D277: the hole sits in the
// middle of the band, so the white of the eye never runs into the face. D278: so does the wink.
function Mask({ ink }: InkProps): ReactNode {
  return (
    <>
      <path d="M-28.1 -9.2Q0 -15.7 28.1 -9.2L27 2.7Q0 -2.7 -27 2.7Z" fill={ink} />
      <ellipse cx="-11.3" cy="-5.7" rx="5.3" ry="4" fill={WHITE} />
      <circle cx="-9.7" cy="-5.2" r="2.4" fill={ink} />
      <path d="M6.4 -4.45q5-5 9.9 0" {...lines(WHITE, 2.6)} />
    </>
  )
}

// The smile goes over the tongue, so the tongue hangs from it.
function Mouth({ ink }: InkProps): ReactNode {
  return (
    <>
      <path
        d="M-3.8 16.2q0 8.6 4.9 8.6q4.9 0 4.9-8.6z"
        fill={TONGUE}
        stroke={ink}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M1.1 18.4v3.2" {...lines(ink, 1.8)} />
      <path d="M-8.6 13q9.7 7.6 19.4 0" {...lines(ink, 3.2)} />
    </>
  )
}

// D269, D276: a winking bandit with a sack of cards, from docs/mockups/cards/swap-round-6.html
// (G1 with C), with a bigger head so nothing is cut (swap-sizes.png, 27).
export function SwapFace({ ink }: FaceProps): ReactNode {
  return (
    <g data-testid="bandit">
      <SackOfCards ink={ink} />
      <path d="M68 78.7Q75 58 78 31" {...lines(ink, 3.6)} />
      <g transform={HEAD_PLACE}>
        <MaskTails ink={ink} />
        <Head ink={ink} cx={0} cy={0} r={HEAD_RADIUS} />
        <Mask ink={ink} />
        <ellipse cx="-12.4" cy="7.6" rx="4.9" ry="3" fill={BLUSH} />
        <ellipse cx="12.4" cy="7.6" rx="4.9" ry="3" fill={BLUSH} />
        <Mouth ink={ink} />
      </g>
    </g>
  )
}
