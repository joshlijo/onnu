import type { ReactNode } from "react"

// D253: two players have no direction to show, so the badge starts at three.
export const MIN_PLAYERS_FOR_DIRECTION = 3

const CLOCKWISE_LABEL = "Play goes clockwise"
const REVERSED_LABEL = "Play goes the other way"
// A ring open at the top right, with an arrowhead where it ends. Strokes only, flat (D18).
const RING_PATH = "M20 12a8 8 0 1 1-2.6-5.9"
const HEAD_PATH = "M19.5 2.5v5.5h-5.5"

type Props = { direction: 1 | -1 }

// A small ring-arrow on the draw deck, just above the word. It is mirrored after a Thirumbu.
export function DirectionBadge({ direction }: Props): ReactNode {
  const clockwise = direction === 1
  return (
    <span
      className="direction-badge"
      data-testid="direction-badge"
      data-direction={clockwise ? "clockwise" : "anticlockwise"}
      role="img"
      aria-label={clockwise ? CLOCKWISE_LABEL : REVERSED_LABEL}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={RING_PATH} />
        <path d={HEAD_PATH} />
      </svg>
    </span>
  )
}
