import { useLayoutEffect, useRef, type ReactNode } from "react"
import { animate, useReducedMotion } from "motion/react"
import type { Card as CardData } from "@onnu/rules"
import { Card } from "../cards/card"
import { CardBack } from "../cards/card-back"
import {
  anchorSelector,
  cardSelector,
  FLIGHT_MS,
  FLIGHT_STAGGER_MS,
  isGroupDraw,
  TURN_OVER_MS,
  type Flight,
} from "./flights"
import { DrawRowPiece } from "./draw-row-piece"
import { anchorCentre } from "./seat-anchors"

const MS_PER_SECOND = 1000
const FADE_S = 0.12
const STAGGER_S = FLIGHT_STAGGER_MS / MS_PER_SECOND
const TURN_OVER_S = TURN_OVER_MS / MS_PER_SECOND
// A back-out curve: the card overshoots a little, then settles, which reads as a bounce.
const LANDING_EASE: [number, number, number, number] = [0.34, 1.4, 0.64, 1]

type PieceProps = { flight: Flight; index: number; face: CardData | null }

// One card in the air. It is invisible (CSS) until its anchors are read after layout, so the
// table has its real positions; a missing anchor leaves it invisible. The effect depends on the
// anchors' selectors, not the flight object, so a re-render does not restart the flight. A back
// flying to my hand with a known face turns over into it as it lands (D100).
function FlightPiece({ flight, index, face }: PieceProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const fromSelector = anchorSelector(flight.from)
  const faceId = face?.id ?? null
  // D116: a drawn card's back lands in that card's own slot, not the middle of the hand.
  const toSelector = faceId === null ? anchorSelector(flight.to) : cardSelector(faceId)
  useLayoutEffect(() => {
    const element = ref.current
    const from = anchorCentre(fromSelector)
    const to = anchorCentre(toSelector)
    if (element === null || from === null || to === null) return
    const duration = FLIGHT_MS / MS_PER_SECOND
    const delay = index * STAGGER_S
    const landed = delay + duration
    animate(
      element,
      { x: [from.x, to.x], y: [from.y, to.y], opacity: [1, 1] },
      { duration, delay, ease: LANDING_EASE }
    )
    let fadeAt = landed
    if (faceId !== null && back.current !== null && front.current !== null) {
      animate(element, { scaleX: [1, 0, 1] }, { duration: TURN_OVER_S * 2, delay: landed })
      animate(back.current, { opacity: 0 }, { duration: 0, delay: landed + TURN_OVER_S })
      animate(front.current, { opacity: 1 }, { duration: 0, delay: landed + TURN_OVER_S })
      fadeAt = landed + TURN_OVER_S * 2
    }
    animate(element, { opacity: 0 }, { duration: FADE_S, delay: fadeAt })
  }, [fromSelector, toSelector, index, faceId])
  return (
    <div ref={ref} className="flight-card" data-testid="flight">
      <div ref={back}>
        {flight.card === null ? <CardBack /> : <Card card={flight.card} size="pile" />}
      </div>
      {face === null ? null : (
        <div ref={front} className="flight-face">
          <Card card={face} size="pile" />
        </div>
      )}
    </div>
  )
}

type LayerProps = { flights: readonly Flight[]; faces: readonly CardData[] }

// D100: cards fly between seats, hand, deck and pile. The table keys this by the frame's seq, so
// each live frame flies once. Reduced motion draws nothing (D98).
export function FlightLayer({ flights, faces }: LayerProps): ReactNode {
  const reduced = useReducedMotion()
  if (reduced) return null
  return (
    <div className="flight-layer" aria-hidden="true">
      {flights.flatMap((flight, flightIndex) =>
        Array.from({ length: flight.count }, (_, index) => {
          const key = `${String(flightIndex)}-${String(index)}`
          const grouped = isGroupDraw(flight, faces) ? (faces[index] ?? null) : null
          if (grouped !== null) {
            return (
              <DrawRowPiece
                key={key}
                index={index}
                count={flight.count}
                face={grouped}
                from={flight.from}
              />
            )
          }
          return (
            <FlightPiece
              key={key}
              flight={flight}
              index={index}
              face={
                flight.card === null && flight.to.kind === "hand" ? (faces[index] ?? null) : null
              }
            />
          )
        })
      )}
    </div>
  )
}
