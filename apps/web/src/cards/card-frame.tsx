import type { ReactNode } from "react"

// One card's drawing space; 100 by 148 is the mockup's 5 / 7.4 ratio.
export const CARD_VIEW_BOX = "0 0 100 148"
export const CARD_CENTRE = { x: 50, y: 72 } as const
// Turns the top-left corner into the bottom-right one.
export const OPPOSITE_CORNER = `rotate(180 ${String(CARD_CENTRE.x)} ${String(CARD_CENTRE.y)})`

export const BODY = { x: 2.5, y: 2.5, width: 95, height: 139, rx: 17 } as const
const LIP_DROP = 4

// D18: a flat body with a hard lip under it, drawn as a second shape, never a blur.
export function CardFrame({ fill, stroke }: { fill: string; stroke: string }): ReactNode {
  return (
    <>
      <rect {...BODY} y={BODY.y + LIP_DROP} fill={stroke} />
      <rect {...BODY} fill={fill} stroke={stroke} strokeWidth="5" />
    </>
  )
}

// D56: a not-playable card is washed out but stays solid, so a card under it never shows
// through. A flat paper-coloured layer, not transparency or a filter.
const WASH = "#ffffff"
const WASH_OPACITY = 0.55

export function DimWash(): ReactNode {
  return <rect {...BODY} fill={WASH} opacity={WASH_OPACITY} data-testid="dim-wash" />
}
