import type { ReactNode } from "react"
import type { Colour } from "@onnu/rules"

const DOODLE_VIEW_BOX = "0 0 24 24"
const LEAF_VEIN = "#ffffff"

// D18: a doodle per colour, so colour is never the only cue.
const DOODLE_PATH: Record<Colour, ReactNode> = {
  red: <path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3-2 7-10 13z" />,
  yellow: <path d="M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z" />,
  green: (
    <>
      <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" />
      <path d="M5 19l9-9" stroke={LEAF_VEIN} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  blue: <path d="M12 2s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13z" />,
}

type Props = { colour: Colour; x?: number; y?: number; size?: number }

// Carries its own colour class, so it reads right on a card or on a colour button.
export function Doodle({ colour, x, y, size }: Props): ReactNode {
  return (
    <svg
      viewBox={DOODLE_VIEW_BOX}
      x={x}
      y={y}
      width={size}
      height={size}
      className={`doodle k-${colour}`}
      fill="var(--cink)"
      data-doodle={colour}
      aria-hidden="true"
    >
      {DOODLE_PATH[colour]}
    </svg>
  )
}
