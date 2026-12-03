import { useReducedMotion } from "motion/react"
import type { Card, PlayerId } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { FLIGHT_MS, flightsFor, type Flight } from "./flights"
import { useDrawnCards } from "./use-drawn-cards"

type LiveFlights = {
  flights: Flight[]
  // My own new cards, so a flying back to my hand can turn over into its face (D100).
  faces: Card[]
  // How long the pile keeps its old top while a played card flies in; 0 when nothing flies.
  holdMs: number
}

export function useLiveFlights(state: StateFrame, viewer: PlayerId | null): LiveFlights {
  const reduced = useReducedMotion()
  const flights = flightsFor(state.event, viewer)
  const faces = useDrawnCards(state.role === "seat" ? state.view.hand : null, state.seq)
  const holdMs = !reduced && flights.some((flight) => flight.to.kind === "pile") ? FLIGHT_MS : 0
  return { flights, faces, holdMs }
}
