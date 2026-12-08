import type { ReactNode } from "react"
import { Fill } from "../draw/paint"
import { pts, rough } from "../draw/paths"
import type { PairSpot } from "./steel"

// A35 D139: the phone's hero sits in the free strip under the piles, y 430-530 of the 390 x 844
// scene. The scene is sliced to a 360 x 740 screen at 0.9231, so screen y 470 is scene y 530
// (coffee-tall-options.js toScene).

export const TALL_EDGE = 2
export const TALL_GRAIN = 0.26
export const TALL_WIDTH = 390
export const TALL_HEIGHT = 844
/** Where the tumblers' ledge sits. */
export const STRIP_BASE = 530

/** The two tumblers on the phone, the left davara's foot a few pixels above the ledge. */
export const HERO: Required<PairSpot> = { x: 34, y: STRIP_BASE - 4, scale: 0.78 }

/** The ledge and the wall under it, down to the bottom of the screen (coffee-tall-options.js sill). */
export function Sill(props: { base: number; wall: string; face: string; top: string }): ReactNode {
  const { base, wall, face, top } = props
  return (
    <>
      <rect y={base + 20} width={TALL_WIDTH} height={TALL_HEIGHT - base} fill={wall} />
      <Fill
        d={rough(pts([0, base + 2, 390, base - 3, 390, base + 22, 0, base + 26]), 2, 12)}
        fill={face}
      />
      <Fill
        d={rough(pts([0, base - 4, 390, base - 8, 390, base + 8, 0, base + 10]), 2, 13)}
        fill={top}
      />
    </>
  )
}
