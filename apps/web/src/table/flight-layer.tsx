import { useLayoutEffect, useRef, type ReactNode } from "react"
import { animate, useReducedMotion } from "motion/react"
import type { Card as CardData } from "@onnu/rules"
import { CardBack } from "../cards/card-back"
import { cardSpot, setWidth, sizesBetween } from "./card-spots"
import { DrawRowPiece } from "./draw-row-piece"
import {
  anchorSelector,
  cardSelector,
  FLIGHT_MS,
  FLIGHT_STAGGER_MS,
  isGroupDraw,
  LANDING_EASE,
  TURN_AT_MS,
  TURN_MS,
  type Flight,
} from "./flights"
import { seenUntilLanded } from "./seen-until-landed"
import { TurningCard } from "./turning-card"

const MS_PER_SECOND = 1000
const FADE_S = 0.12
// The landed card stays a moment over the real one, so a late timer never shows an empty slot.
const HOLD_S = 0.06
const STAGGER_S = FLIGHT_STAGGER_MS / MS_PER_SECOND

type PieceProps = { flight: Flight; index: number; face: CardData | null }

// One card in the air. It is invisible (CSS) until its anchors are read after layout, so the
// table has its real positions; a missing anchor leaves it invisible. The effect depends on the
// anchors' selectors, not the flight object, so a re-render does not restart the flight. A back
// flying to my hand with a known face turns over into it on the way (D295).
function FlightPiece({ flight, index, face }: PieceProps): ReactNode {
  const ref = useRef<HTMLDivElement>(null)
  const fromSelector = anchorSelector(flight.from)
  // D116: a drawn card's back lands in that card's own slot, not the middle of the hand.
  const toSelector = face === null ? anchorSelector(flight.to) : cardSelector(face.id)
  const delayMs = index * FLIGHT_STAGGER_MS
  useLayoutEffect(() => {
    const element = ref.current
    const from = cardSpot(fromSelector)
    const to = cardSpot(toSelector)
    if (element === null || from === null || to === null) return
    const duration = FLIGHT_MS / MS_PER_SECOND
    const delay = index * STAGGER_S
    const { width, start, end } = sizesBetween(from.width, to.width)
    setWidth(element, width)
    const seen = seenUntilLanded(delay, duration + HOLD_S, FADE_S)
    animate(
      element,
      {
        x: [from.x, to.x],
        y: [from.y, to.y],
        scale: [start, end],
        rotate: [0, to.tilt],
        opacity: seen.opacity,
      },
      { duration, delay, ease: LANDING_EASE, opacity: seen.transition }
    )
  }, [fromSelector, toSelector, index])
  return (
    <div ref={ref} className="flight-card" data-testid="flight">
      {face === null ? (
        <CardBack />
      ) : (
        <TurningCard face={face} turnAtMs={delayMs + TURN_AT_MS} turnMs={TURN_MS} />
      )}
    </div>
  )
}

type LayerProps = { flights: readonly Flight[]; faces: readonly CardData[] }

// D100: backs fly between seats, hand and deck; a played card is a PileFlightPiece. The table keys
// this by the frame's seq, so each live frame flies once. Reduced motion draws nothing (D98).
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
              face={flight.to.kind === "hand" ? (faces[index] ?? null) : null}
            />
          )
        })
      )}
    </div>
  )
}
