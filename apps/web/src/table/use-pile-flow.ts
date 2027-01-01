import { useState } from "react"
import type { StateFrame } from "@onnu/protocol"
import { usePageHidden } from "../places/use-page-hidden"
import type { Flight } from "./flights"
import {
  landPile,
  nextPile,
  settlePile,
  startPile,
  type PileCard,
  type PileFlight,
  type PileFrame,
} from "./pile-flow"

type ShownPile = {
  top: PileCard
  under: readonly PileCard[]
  flying: readonly PileFlight[]
  land: (key: number) => void
}

// D100, D286: the pile as this screen draws it. Adjusted while rendering, so the frame that
// brings a card never shows it on the pile before it flies. A hidden page runs no animation, so
// nothing stays in the air there. With reduced motion the caller passes no flight.
export function usePileFlow(state: StateFrame, flight: Flight | null): ShownPile {
  const hidden = usePageHidden()
  const frame: PileFrame = {
    game: state.game,
    seq: state.seq,
    topCard: state.view.topCard,
    flight: hidden ? null : flight,
    hasEvent: state.event !== null,
  }
  // Each frame is applied once. React renders again after a change made while rendering, and a
  // frame with no event applied twice would pass for its own resync and end the flights.
  const [held, setHeld] = useState(() => ({ state, flow: startPile(frame) }))
  const followed = held.state === state ? held.flow : nextPile(held.flow, frame)
  const flow = hidden ? settlePile(followed) : followed
  if (flow !== held.flow || state !== held.state) setHeld({ state, flow })
  return {
    top: flow.top,
    under: flow.under,
    flying: flow.flying,
    land: (key) => {
      setHeld((current) => ({ ...current, flow: landPile(current.flow, key) }))
    },
  }
}
