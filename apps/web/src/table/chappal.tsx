import type { ReactNode } from "react"
import { ChappalArt } from "../cards/faces/chappal-art"

const CHAPPAL_INK = "#3a2d57"
const ART_BOX = "20 6 64 98"

// The chappal on its own, for the turn marker and the deal (D102, D103).
export function Chappal(): ReactNode {
  return (
    <svg viewBox={ART_BOX} className="chappal" aria-hidden="true">
      <ChappalArt ink={CHAPPAL_INK} />
    </svg>
  )
}
