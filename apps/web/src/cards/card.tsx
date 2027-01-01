import type { ReactNode } from "react"
import { isWild, type Card as CardData } from "@onnu/rules"
import { CARD_VIEW_BOX, CardFrame, DimWash, OPPOSITE_CORNER } from "./card-frame"
import { cardLabel, POWER_NAME } from "./card-label"
import { CornerSymbol } from "./corner-symbol"
import { AddiVenumaFace } from "./faces/addi-venuma"
import type { FaceProps } from "./faces/face-parts"
import { KonjoFace } from "./faces/konjo"
import { KovamFace } from "./faces/kovam"
import { NeraiyaFace } from "./faces/neraiya"
import { PodaFace } from "./faces/poda"
import { RainbowDaFace } from "./faces/rainbow-da"
import { SwapFace } from "./faces/swap"
import { UnmaiyaFace } from "./faces/unmaiya"
import { ThirumbuFace } from "./faces/thirumbu"
import { NumberFace } from "./number-face"

export type CardSize = "hand" | "pile" | "small"

type PowerCard = Exclude<CardData, { kind: "number" }>

const FACES: Record<PowerCard["kind"], (props: FaceProps) => ReactNode> = {
  poda: PodaFace,
  thirumbu: ThirumbuFace,
  konjo: KonjoFace,
  kovam: KovamFace,
  "rainbow-da": RainbowDaFace,
  neraiya: NeraiyaFace,
  "addi-venuma": AddiVenumaFace,
  unmaiya: UnmaiyaFace,
  swap: SwapFace,
}

// Wild drawings stay in the table ink, as in the mockup; only their trim is burnt orange.
const WILD_ART_INK = "#3a2d57"
const NAME_PILL_FILL = "#ffffff"
// D182: one name box and one letter size on all nine, so no name reaches a corner symbol.
const NAME_BOX = { x: 13, y: 100, width: 74, height: 19 } as const
const NAME_FONT_SIZE = 10.5
const NAME_BASELINE_Y = 113.2
const ART = { x: 10.5, y: 17.75, size: 79 } as const
const CORNER = { inset: 7, size: 18 } as const

function PowerFace({ card }: { card: PowerCard }): ReactNode {
  const Face = FACES[card.kind]
  const corner = (
    <CornerSymbol kind={card.kind} x={CORNER.inset} y={CORNER.inset} size={CORNER.size} />
  )
  return (
    <>
      {corner}
      <g transform={OPPOSITE_CORNER}>{corner}</g>
      <svg
        x={ART.x}
        y={ART.y}
        width={ART.size}
        height={ART.size}
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <Face ink={isWild(card) ? WILD_ART_INK : "var(--cink)"} tint="var(--tint)" />
      </svg>
      <rect
        data-testid="name-box"
        {...NAME_BOX}
        rx={NAME_BOX.height / 2}
        fill={NAME_PILL_FILL}
        stroke="var(--cink)"
        strokeWidth="2.5"
      />
      <text
        x="50"
        y={NAME_BASELINE_Y}
        textAnchor="middle"
        fontSize={NAME_FONT_SIZE}
        fill="var(--cink)"
      >
        {POWER_NAME[card.kind]}
      </text>
    </>
  )
}

// D50: every card is one SVG. Its colour class sets --tint and --cink (card-tokens.css).
type Props = { card: CardData; size: CardSize; dimmed?: boolean }

export function Card({ card, size, dimmed = false }: Props): ReactNode {
  const tone = isWild(card) ? "wild" : card.colour
  return (
    <svg
      viewBox={CARD_VIEW_BOX}
      className={`card card-${size} k-${tone}`}
      role="img"
      aria-label={cardLabel(card)}
    >
      <CardFrame fill="var(--tint)" stroke="var(--cink)" />
      {card.kind === "number" ? <NumberFace card={card} /> : <PowerFace card={card} />}
      {dimmed ? <DimWash /> : null}
    </svg>
  )
}
