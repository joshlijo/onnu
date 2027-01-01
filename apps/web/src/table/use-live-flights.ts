import { useReducedMotion } from "motion/react"
import type { Card, PlayerId } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { flightsFor, throwerOf, type Flight } from "./flights"
import { useArrivals } from "./use-arrivals"
import { useDrawnCards } from "./use-drawn-cards"

type LiveFlights = {
  // Everything that flies for this frame except a card on its way to the pile.
  flights: Flight[]
  // D286: the played card, which may outlive this frame; null under reduced motion.
  pileFlight: Flight | null
  // My own new cards, so a flying back to my hand can turn over into its face (D100).
  faces: Card[]
  // D116: my new cards whose flying back has not landed; the hand hides them until it does.
  arriving: ReadonlySet<string>
}

export function useLiveFlights(state: StateFrame, viewer: PlayerId | null): LiveFlights {
  const reduced = useReducedMotion()
  const { players, direction } = state.view
  const thrower =
    state.event?.kind === "took" ? throwerOf(state.event.by, players, direction) : null
  const all = flightsFor(state.event, viewer, thrower)
  const flights = all.filter((flight) => flight.to.kind !== "pile")
  const played = all.find((flight) => flight.to.kind === "pile") ?? null
  const faces = useDrawnCards(state.role === "seat" ? state.view.hand : null, state.seq)
  const flying = !reduced && flights.some((flight) => flight.to.kind === "hand")
  const arriving = useArrivals(faces, state.seq, flying)
  return { flights, pileFlight: reduced ? null : played, faces, arriving }
}
