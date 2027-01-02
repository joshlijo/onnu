import { useEffectEvent, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react"
import { animate } from "motion/react"
import type { Card as CardData } from "@onnu/rules"
import { Card } from "../cards/card"
import { cardWidth, setWidth, type Lifted } from "./card-spots"
import { anchorSelector, FLIGHT_MS, LANDING_EASE, startScale, type Flight } from "./flights"
import { anchorCentre, type Point } from "./seat-anchors"

const MS_PER_SECOND = 1000
// The card lands by now even if the browser never says that its animation ended.
export const LANDING_LIMIT_MS = FLIGHT_MS + 250

const HAND_CARD = `${anchorSelector({ kind: "hand" })} .card`

type Props = {
  flight: Flight
  card: CardData
  onLanded: () => void
  /** D294: the card last tapped in my hand, and where it stood. */
  lifted?: RefObject<Lifted | null>
}

// D285, D286: one played card on its way to the pile. It stays fully visible until `onLanded`
// changes the pile and removes it in the same commit, so there is no gap and no double card. The
// effect depends on the anchors' selectors, so a newer frame does not restart the flight.
export function PileFlightPiece({ flight, card, onLanded, lifted }: Props): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const aim = useRef<Point | null>(null)
  const origin = useRef<Lifted | null>(null)
  const land = useEffectEvent(onLanded)
  const fromSelector = anchorSelector(flight.from)
  const toSelector = anchorSelector(flight.to)
  const fromHand = flight.from.kind === "hand"
  const cardId = card.id
  useLayoutEffect(() => {
    const element = ref.current
    // Kept from the first run: the hand forgets the place at once, and a dev server runs this twice.
    origin.current ??= fromHand && lifted?.current?.cardId === cardId ? lifted.current : null
    const tapped = origin.current
    const from = tapped ?? anchorCentre(fromSelector)
    const to = anchorCentre(toSelector)
    if (element === null || from === null || to === null) {
      land()
      return undefined
    }
    aim.current = to
    let waiting = true
    const finish = (): void => {
      if (!waiting) return
      waiting = false
      land()
    }
    // From a seat it leaves at its own width in the stylesheet, so that is read before it is set.
    const source =
      tapped?.width ?? cardWidth(fromHand ? document.querySelector(HAND_CARD) : element)
    const pileWidth = cardWidth(document.querySelector(`${toSelector} .discard-top .card`)) ?? 0
    if (pileWidth > 0) setWidth(element, pileWidth)
    // Two keyframes each: with more, older Safari takes an overshoot off its fast path (D285).
    const motion = animate(
      element,
      {
        x: [from.x, to.x],
        y: [from.y, to.y],
        scale: [startScale(source, pileWidth), 1],
        rotate: [tapped?.tilt ?? 0, 0],
        opacity: [1, 1],
      },
      { duration: FLIGHT_MS / MS_PER_SECOND, ease: LANDING_EASE }
    )
    void motion.finished.then(finish)
    const limit = setTimeout(finish, LANDING_LIMIT_MS)
    return () => {
      waiting = false
      clearTimeout(limit)
      motion.stop()
      element.style.removeProperty("width")
    }
  }, [fromSelector, toSelector, fromHand, cardId, lifted])
  // D286: a newer frame can move the pile while the card is in the air, as when a button comes or
  // goes. The card moves with it, on `translate`, which the animation leaves alone.
  useLayoutEffect(() => {
    const pile = anchorCentre(toSelector)
    if (ref.current === null || aim.current === null || pile === null) return
    const moved = { x: pile.x - aim.current.x, y: pile.y - aim.current.y }
    if (moved.x === 0 && moved.y === 0) ref.current.style.removeProperty("translate")
    else {
      ref.current.style.translate = `calc(-50% + ${String(moved.x)}px) calc(-50% + ${String(moved.y)}px)`
    }
  })
  return (
    <div ref={ref} className="flight-card" data-testid="flight">
      <Card card={card} size="pile" />
    </div>
  )
}
