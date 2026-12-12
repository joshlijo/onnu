import { useReducedMotion } from "motion/react"
import type { Card, PlayerId } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { FLIGHT_MS, flightsFor, throwerOf, type Flight } from "./flights"
import { useArrivals } from "./use-arrivals"
import { useDrawnCards } from "./use-drawn-cards"

type LiveFlights = {
  flights: Flight[]
  // My own new cards, so a flying back to my hand can turn over into its face (D100).
  faces: Card[]
  // How long the pile keeps its old top while a played card flies in; 0 when nothing flies.
  holdMs: number
  // D116: my new cards whose flying back has not landed; the hand hides them until it does.
  arriving: ReadonlySet<string>
}

export function useLiveFlights(state: StateFrame, viewer: PlayerId | null): LiveFlights {
  const reduced = useReducedMotion()
  const { players, direction } = state.view
  const thrower =
    state.event?.kind === "took" ? throwerOf(state.event.by, players, direction) : null
  const flights = flightsFor(state.event, viewer, thrower)
  const faces = useDrawnCards(state.role === "seat" ? state.view.hand : null, state.seq)
  const holdMs = !reduced && flights.some((flight) => flight.to.kind === "pile") ? FLIGHT_MS : 0
  const flying = !reduced && flights.some((flight) => flight.to.kind === "hand")
  const arriving = useArrivals(faces, state.seq, flying)
  return { flights, faces, holdMs, arriving }
}
