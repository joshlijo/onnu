import { useLayoutEffect, useRef, type ReactNode } from "react"
import { animate } from "motion/react"
import type { Card as CardData } from "@onnu/rules"
import { Card } from "../cards/card"
import { CardBack } from "../cards/card-back"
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
import { anchorCentre } from "./seat-anchors"

const MS_PER_SECOND = 1000
const FADE_MS = 120
const HAND_SELECTOR = anchorSelector({ kind: "hand" })

type PieceProps = { index: number; count: number; face: CardData; from: Anchor }

// D119, D120: one card of a group draw. A single animation carries it from the deck to its spot in
// the row, holds it there while the faces turn over, then slides it into its own slot. The effect
// depends on selectors and numbers, not objects, so a re-render does not restart it.
export function DrawRowPiece({ index, count, face, from }: PieceProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const fromSelector = anchorSelector(from)
  const slotSelector = cardSelector(face.id)
  useLayoutEffect(() => {
    const element = ref.current
    const hand = document.querySelector(HAND_SELECTOR)
    const start = anchorCentre(fromSelector)
    const slot = anchorCentre(slotSelector)
    if (element === null || hand === null || start === null || slot === null) return
    const size = element.getBoundingClientRect()
    const spot = rowPoints(
      hand.getBoundingClientRect(),
      count,
      size.width * ROW_SCALE,
      size.height * ROW_SCALE,
      window.innerWidth
    )[index]
    if (spot === undefined) return
    const { flyAt, turnAt, slideAt, landedAt } = groupTimes(index, count)
    const total = landedAt + FADE_MS
    const times = [0, flyAt, flyAt + GROUP_FLY_MS, slideAt, landedAt, total].map((ms) => ms / total)
    animate(
      element,
      {
        x: [start.x, start.x, spot.x, spot.x, slot.x, slot.x],
        y: [start.y, start.y, spot.y, spot.y, slot.y, slot.y],
        scale: [1, 1, ROW_SCALE, ROW_SCALE, 1, 1],
        opacity: [1, 1, 1, 1, 1, 0],
      },
      {
        duration: total / MS_PER_SECOND,
        times,
        ease: ["linear", "easeOut", "linear", "easeInOut", "linear"],
      }
    )
    const turn = GROUP_TURN_MS / MS_PER_SECOND
    animate(element, { scaleX: [1, 0, 1] }, { duration: turn, delay: turnAt / MS_PER_SECOND })
    const swapAt = turnAt / MS_PER_SECOND + turn / 2
    if (back.current !== null) animate(back.current, { opacity: 0 }, { duration: 0, delay: swapAt })
    if (front.current !== null)
      animate(front.current, { opacity: 1 }, { duration: 0, delay: swapAt })
  }, [fromSelector, slotSelector, index, count])
  return (
    <div ref={ref} className="flight-card" data-testid="flight">
      <div ref={back}>
        <CardBack />
      </div>
      <div ref={front} className="flight-face">
        <Card card={face} size="pile" />
      </div>
    </div>
  )
}
