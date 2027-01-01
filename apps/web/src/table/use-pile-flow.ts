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
  const [flow, setFlow] = useState(() => startPile(frame))
  const followed = nextPile(flow, frame)
  const next = hidden ? settlePile(followed) : followed
  if (next !== flow) setFlow(next)
  return {
    top: next.top,
    under: next.under,
    flying: next.flying,
    land: (key) => {
      setFlow((current) => landPile(current, key))
    },
  }
}
