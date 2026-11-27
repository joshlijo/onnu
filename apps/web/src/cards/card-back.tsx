import type { ReactNode } from "react"
import { CARD_VIEW_BOX, CardFrame } from "./card-frame"

const INK = "#3a2d57"
const PAPER = "#ffffff"
const STITCH = "rgba(58, 45, 87, 0.45)"

type Props = { size?: "pile" | "small" }

// D18: the word Onnu with its Tamil spelling, inside a stitched border. Small backs keep only
// the border, as in the mockup. Decorative: a count always sits beside a stack of backs.
export function CardBack({ size = "pile" }: Props): ReactNode {
  return (
    <svg viewBox={CARD_VIEW_BOX} className={`card card-${size}`} aria-hidden="true">
      <CardFrame fill={PAPER} stroke={INK} />
      <rect
        x="11"
        y="15"
        width="78"
        height="113"
        rx="12"
        fill="none"
        stroke={STITCH}
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      {size === "small" ? null : (
        <>
          <text x="50" y="78" textAnchor="middle" fontSize="28" fill={INK}>
            Onnu
          </text>
          <text x="50" y="98" textAnchor="middle" fontSize="13" fill={INK} opacity="0.7">
            ஒன்று
          </text>
        </>
      )}
    </svg>
  )
}
