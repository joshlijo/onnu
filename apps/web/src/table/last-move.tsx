import type { ReactNode } from "react"
import type { PlayerId } from "@onnu/rules"
import type { RoomFrame, StateFrame } from "@onnu/protocol"
import { eventText, statusChips } from "./event-text"

const UNKNOWN_NAME = "Player"

// D61: what just happened, and the Kovam and bounce chips, under the piles.
export function LastMove({
  state,
  room,
  viewer,
}: {
  state: StateFrame
  room: RoomFrame
  viewer: PlayerId | null
}): ReactNode {
  const nameOf = (id: PlayerId) => room.seats.find((seat) => seat.id === id)?.name ?? UNKNOWN_NAME
  const chips = statusChips(state.view, viewer, nameOf)
  return (
    <div className="last-move" aria-live="polite">
      {state.event === null ? null : (
        <p className="last-move-line" data-testid="last-move">
          {eventText(state.event, viewer, nameOf)}
        </p>
      )}
      {chips.map((chip) => (
        <span key={chip} className="chip" data-testid="status-chip">
          {chip}
        </span>
      ))}
    </div>
  )
}
