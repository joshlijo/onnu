import { useEffectEvent, useLayoutEffect, useRef, type ReactNode } from "react"
import { animate } from "motion/react"
import type { Card as CardData } from "@onnu/rules"
import { Card } from "../cards/card"
import { anchorSelector, FLIGHT_MS, type Flight } from "./flights"
import { anchorCentre } from "./seat-anchors"

const MS_PER_SECOND = 1000
// A back-out curve: the card overshoots a little, then settles, which reads as a bounce.
const LANDING_EASE: [number, number, number, number] = [0.34, 1.4, 0.64, 1]
// The card lands by now even if the browser never says that its animation ended.
export const LANDING_LIMIT_MS = FLIGHT_MS + 250

type Props = { flight: Flight; card: CardData; onLanded: () => void }

// D285, D286: one played card on its way to the pile. It stays fully visible until `onLanded`
// changes the pile and removes it in the same commit, so there is no gap and no double card. The
// effect depends on the anchors' selectors, so a newer frame does not restart the flight.
export function PileFlightPiece({ flight, card, onLanded }: Props): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const land = useEffectEvent(onLanded)
  const fromSelector = anchorSelector(flight.from)
  const toSelector = anchorSelector(flight.to)
  useLayoutEffect(() => {
    const element = ref.current
    const from = anchorCentre(fromSelector)
    const to = anchorCentre(toSelector)
    if (element === null || from === null || to === null) {
      land()
      return undefined
    }
    let waiting = true
    const finish = (): void => {
      if (!waiting) return
      waiting = false
      land()
    }
    const motion = animate(
      element,
      { x: [from.x, to.x], y: [from.y, to.y], opacity: [1, 1] },
      { duration: FLIGHT_MS / MS_PER_SECOND, ease: LANDING_EASE }
    )
    void motion.finished.then(finish)
    const limit = setTimeout(finish, LANDING_LIMIT_MS)
    return () => {
      waiting = false
      clearTimeout(limit)
      motion.stop()
    }
  }, [fromSelector, toSelector])
  return (
    <div ref={ref} className="flight-card" data-testid="flight">
      <Card card={card} size="pile" />
    </div>
  )
}
