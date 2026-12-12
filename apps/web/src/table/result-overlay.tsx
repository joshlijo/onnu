import type { ReactNode } from "react"
import type { PlayerView, SpectatorView } from "@onnu/rules"
import type { RoomFrame } from "@onnu/protocol"
import { Avatar } from "../avatars/avatar"
import { WORDS } from "../content/words"

const WINNER_AVATAR_SIZE = 72
const UNKNOWN_NAME = "Player"

type Props = {
  view: PlayerView | SpectatorView
  room: RoomFrame
  viewer: string | null
  canRematch: boolean
  onRematch: () => void
}

// D60: a flat card over the final table, which stays visible behind it. D162: it shows the
// winner and each seat's wins in this room, not the cards left.
export function ResultOverlay({ view, room, viewer, canRematch, onRematch }: Props): ReactNode {
  const winner = room.seats.find((seat) => seat.id === view.winner)
  const winLine =
    view.winner === viewer ? WORDS.youWin : `${winner?.name ?? UNKNOWN_NAME} ${WORDS.wins}`
  return (
    <>
      {/* A flat paper layer, no blur (D18): the last board stays visible but calm. */}
      <div className="result-wash" data-testid="result-wash" />
      <section className="result" data-testid="result">
        {view.winner === null ? (
          <>
            <h2>No winner</h2>
            {view.endReason === "dead" ? <p data-testid="end-reason">Out of cards</p> : null}
            {view.endReason === "expired" ? <p data-testid="end-reason">{WORDS.expired}</p> : null}
            {view.endReason === "ended" ? <p data-testid="end-reason">{WORDS.ended}</p> : null}
          </>
        ) : (
          <>
            <Avatar id={winner?.avatar ?? ""} size={WINNER_AVATAR_SIZE} mood="party" />
            <h2 data-testid="winner">{winLine}</h2>
          </>
        )}
        <ul className="wins">
          {room.seats.map((seat) => (
            <li key={seat.id} data-testid="wins">
              <span>{seat.name}</span>
              <b>{room.wins[seat.id] ?? 0}</b>
            </li>
          ))}
        </ul>
        {canRematch ? (
          <button type="button" className="button" onClick={onRematch} data-testid="rematch">
            {WORDS.rematch}
          </button>
        ) : null}
      </section>
    </>
  )
}
