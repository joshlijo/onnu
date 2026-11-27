import type { ReactNode } from "react"
import type { Card } from "@onnu/rules"
import { OPPOSITE_CORNER } from "./card-frame"
import { Doodle } from "./doodles"

export type NumberCard = Extract<Card, { kind: "number" }>

function Corner({ card }: { card: NumberCard }): ReactNode {
  return (
    <>
      <text x="16" y="25" textAnchor="middle" fontSize="20" fill="var(--cink)">
        {card.value}
      </text>
      <Doodle colour={card.colour} x={10} y={29} size={12} />
    </>
  )
}

// A big number with its colour's doodle (D18), and the same in two corners.
export function NumberFace({ card }: { card: NumberCard }): ReactNode {
  return (
    <>
      <Corner card={card} />
      <g transform={OPPOSITE_CORNER}>
        <Corner card={card} />
      </g>
      <text x="50" y="86" textAnchor="middle" fontSize="56" fill="var(--cink)">
        {card.value}
      </text>
      <Doodle colour={card.colour} x={38} y={94} size={24} />
    </>
  )
}
