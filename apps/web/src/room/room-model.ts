import type { ErrorFrame, RoomFrame, StateFrame } from "@onnu/protocol"

export type ConnectionStatus =
  "connecting" | "open" | "reconnecting" | "unknown-token" | "room-not-found"

// D48: everything the room screens read. `pending` locks moves while one is in flight.
export type RoomModel = {
  status: ConnectionStatus
  room: RoomFrame | null
  state: StateFrame | null
  error: ErrorFrame | null
  pending: boolean
}

export const INITIAL_MODEL: RoomModel = {
  status: "connecting",
  room: null,
  state: null,
  error: null,
  pending: false,
}
