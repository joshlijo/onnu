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
}

// Wild drawings stay in the table ink, as in the mockup; only their trim is burnt orange.
const WILD_ART_INK = "#3a2d57"
const NAME_PILL_FILL = "#ffffff"
type NameStyle = {
  fontSize: number
  pillY: number
  pillHeight: number
  baselineY: number
  padding: number
  // A letter is about this share of the font size wide.
  charRatio: number
}

// Every name is 12 with a 6.4-wide letter; D164 gives Unmaiya? 10.5 and its own letter width,
// because the shared ratio is narrower than the bold font measures at that size.
const DEFAULT_NAME: NameStyle = {
  fontSize: 12,
  pillY: 104,
  pillHeight: 20,
  baselineY: 118,
  padding: 16,
  charRatio: 6.4 / 12,
}
const NAME_STYLES: Partial<Record<PowerCard["kind"], NameStyle>> = {
  unmaiya: {
    fontSize: 10.5,
    pillY: 102,
    pillHeight: 18,
    baselineY: 114.5,
    padding: 14,
    charRatio: 0.6,
  },
}

function PowerFace({ card }: { card: PowerCard }): ReactNode {
  const Face = FACES[card.kind]
  const name = POWER_NAME[card.kind]
  const style = NAME_STYLES[card.kind] ?? DEFAULT_NAME
  const pillWidth = name.length * style.fontSize * style.charRatio + style.padding
  return (
    <>
      <CornerSymbol kind={card.kind} x={8} y={8} size={18} />
      <g transform={OPPOSITE_CORNER}>
        <CornerSymbol kind={card.kind} x={8} y={8} size={18} />
      </g>
      <svg x="12" y="20" width="76" height="76" viewBox="0 0 100 100" aria-hidden="true">
        <Face ink={isWild(card) ? WILD_ART_INK : "var(--cink)"} tint="var(--tint)" />
      </svg>
      <rect
        x={50 - pillWidth / 2}
        y={style.pillY}
        width={pillWidth}
        height={style.pillHeight}
        rx={style.pillHeight / 2}
        fill={NAME_PILL_FILL}
        stroke="var(--cink)"
        strokeWidth="2.5"
      />
      <text
        x="50"
        y={style.baselineY}
        textAnchor="middle"
        fontSize={style.fontSize}
        fill="var(--cink)"
      >
        {name}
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
