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

// D60: a flat card over the final table, which stays visible behind it.
export function ResultOverlay({ view, room, viewer, canRematch, onRematch }: Props): ReactNode {
  const nameOf = (id: string) => room.seats.find((seat) => seat.id === id)?.name ?? UNKNOWN_NAME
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
            <Avatar id={winner?.avatar ?? ""} size={WINNER_AVATAR_SIZE} />
            <h2 data-testid="winner">{winLine}</h2>
          </>
        )}
        <ul className="cards-left">
          {view.players.map((player) => (
            <li key={player.id} data-testid="cards-left">
              <span>{nameOf(player.id)}</span>
              <b>{player.cardCount}</b>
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
