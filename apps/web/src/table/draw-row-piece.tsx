import { useLayoutEffect, useRef, type ReactNode } from "react"
import { animate } from "motion/react"
import type { Card as CardData } from "@onnu/rules"
import { cardSpot, setWidth } from "./card-spots"
import { rowPoints } from "./draw-row"
import {
  anchorSelector,
  cardSelector,
  groupTimes,
  GROUP_FLY_MS,
  GROUP_TURN_MS,
  ROW_SCALE,
  type Anchor,
} from "./flights"
import { TurningCard } from "./turning-card"

const MS_PER_SECOND = 1000
const FADE_MS = 120
const HAND_SELECTOR = anchorSelector({ kind: "hand" })

type PieceProps = { index: number; count: number; face: CardData; from: Anchor }

// D119, D120: one card of a group draw. A single animation carries it from the deck to its spot in
// the row, holds it there while the faces turn over, then slides it into its own slot. It is laid
// out at the row's size and shrunk to the cards at either end (D295). The effect depends on
// selectors and numbers, not objects, so a re-render does not restart it.
export function DrawRowPiece({ index, count, face, from }: PieceProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const fromSelector = anchorSelector(from)
  const slotSelector = cardSelector(face.id)
  useLayoutEffect(() => {
    const element = ref.current
    const hand = document.querySelector(HAND_SELECTOR)
    const start = cardSpot(fromSelector)
    const slot = cardSpot(slotSelector)
    if (element === null || hand === null || start === null || slot === null) return undefined
    const size = element.getBoundingClientRect()
    const width = size.width * ROW_SCALE
    const spot = rowPoints(
      hand.getBoundingClientRect(),
      count,
      width,
      size.height * ROW_SCALE,
      window.innerWidth
    )[index]
    if (spot === undefined || width <= 0) return undefined
    setWidth(element, width)
    const leaves = (start.width ?? size.width) / width
    const lands = (slot.width ?? size.width) / width
    const { flyAt, slideAt, landedAt } = groupTimes(index, count)
    const total = landedAt + FADE_MS
    const times = [0, flyAt, flyAt + GROUP_FLY_MS, slideAt, landedAt, total].map((ms) => ms / total)
    animate(
      element,
      {
        x: [start.x, start.x, spot.x, spot.x, slot.x, slot.x],
        y: [start.y, start.y, spot.y, spot.y, slot.y, slot.y],
        scale: [leaves, leaves, 1, 1, lands, lands],
        rotate: [0, 0, 0, 0, slot.tilt, slot.tilt],
        opacity: [1, 1, 1, 1, 1, 0],
      },
      {
        duration: total / MS_PER_SECOND,
        times,
        ease: ["linear", "easeOut", "linear", "easeInOut", "linear"],
      }
    )
    // The stylesheet's size is read above, so a second run must not find this one.
    return () => {
      element.style.removeProperty("width")
    }
  }, [fromSelector, slotSelector, index, count])
  return (
    <div ref={ref} className="flight-card" data-testid="flight">
      <TurningCard face={face} turnAtMs={groupTimes(index, count).turnAt} turnMs={GROUP_TURN_MS} />
    </div>
  )
}
