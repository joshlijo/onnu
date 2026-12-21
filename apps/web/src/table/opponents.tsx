import type { ReactNode } from "react"
import type { SpectatorView } from "@onnu/rules"
import type { MemberSummary } from "@onnu/protocol"
import { Avatar } from "../avatars/avatar"
import { moodFor } from "../avatars/mood"
import { CardBack } from "../cards/card-back"
import { PresenceDot } from "../ui/presence-dot"
import { anchorName } from "./flights"
import { opponentsClockwise } from "./opponent-order"

const AVATAR_SIZE = 44
// Enough backs to read as a hand; the number beside them is exact.
const MAX_BACKS = 7
const UNKNOWN_NAME = "Player"
// D255: one opponent has a row to itself, so only two or more are slimmed on a phone.
const SLIM_FROM_OPPONENTS = 2

type Props = {
  view: SpectatorView
  seats: MemberSummary[]
  me: string | null
  crying: ReadonlySet<string>
}

// D23: everyone else in a row on top, clockwise from the viewer (D252), with a marker on whose
// turn it is.
export function Opponents({ view, seats, me, crying }: Props): ReactNode {
  const others = opponentsClockwise(view.players, me, view.direction)
  return (
    <ul
      className="opponents"
      data-testid="opponents"
      data-slim={others.length >= SLIM_FROM_OPPONENTS}
    >
      {others.map((player) => {
        const member = seats.find((seat) => seat.id === player.id)
        const isTurn = view.status === "playing" && view.turn === player.id
        const mood = moodFor({
          won: view.winner === player.id,
          crying: crying.has(player.id),
          away: member !== undefined && !member.here,
          turn: isTurn,
        })
        return (
          <li
            key={player.id}
            className={isTurn ? "opponent turn" : "opponent"}
            data-anchor={anchorName({ kind: "seat", playerId: player.id })}
          >
            <span className="avatar-spot">
              <Avatar id={member?.avatar ?? ""} size={AVATAR_SIZE} mood={mood} />
              <PresenceDot here={member?.here ?? false} />
            </span>
            <span className="opponent-name">{member?.name ?? UNKNOWN_NAME}</span>
            <span className="opponent-cards">
              <span className="backs" aria-hidden="true">
                {Array.from({ length: Math.min(player.cardCount, MAX_BACKS) }, (_, index) => (
                  <CardBack key={index} size="small" />
                ))}
              </span>
              <span className="count" data-testid="card-count">
                {player.cardCount}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
