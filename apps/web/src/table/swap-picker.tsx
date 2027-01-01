import { useState, type ReactNode } from "react"
import type { PlayerId, PlayerView } from "@onnu/rules"
import type { MemberSummary } from "@onnu/protocol"
import { Avatar } from "../avatars/avatar"
import { swapTargetLabel, WORDS } from "../content/words"

const AVATAR_SIZE = 40
const UNKNOWN_NAME = "Player"

type Props = {
  players: PlayerView["players"]
  seats: readonly MemberSummary[]
  /** Whether the action bar's own call was armed when this opened (D118). */
  startsCalled: boolean
  locked: boolean
  onSwap: (target: PlayerId, call: boolean) => void
  onCancel: () => void
}

// D272: one big button per player; a tap sends the play. Cancel takes back the whole play.
// D273: the call shows when someone holds one card, and goes out only with a pick of one.
export function SwapPicker(props: Props): ReactNode {
  const { players, seats, startsCalled, locked, onSwap, onCancel } = props
  const [called, setCalled] = useState(startsCalled)
  const canCall = players.some((player) => player.cardCount === 1)
  return (
    <>
      <div className="table-shade" />
      <div
        className="picker thrower swapper"
        role="dialog"
        aria-label={WORDS.swapHeading}
        data-testid="swap-picker"
      >
        <h2>{WORDS.swapHeading}</h2>
        {players.map(({ id, cardCount }) => {
          const seat = seats.find((member) => member.id === id)
          const name = seat?.name ?? UNKNOWN_NAME
          return (
            <button
              key={id}
              type="button"
              className="button swap-target"
              aria-label={swapTargetLabel(name, cardCount)}
              disabled={locked}
              onClick={() => {
                onSwap(id, called && cardCount === 1)
              }}
              data-testid={`swap-with-${id}`}
            >
              <Avatar id={seat?.avatar ?? ""} size={AVATAR_SIZE} mood="waiting" />
              <span className="swap-target-name">{name}</span>
              <span className="swap-target-count">{cardCount}</span>
            </button>
          )
        })}
        <div className="thrower-actions">
          {canCall ? (
            <button
              type="button"
              className="button call arm"
              aria-pressed={called}
              onClick={() => {
                setCalled((armed) => !armed)
              }}
              data-testid="swap-call"
            >
              {WORDS.callLastCard}
            </button>
          ) : null}
          <button
            type="button"
            className="button button-quiet"
            onClick={onCancel}
            data-testid="swap-cancel"
          >
            {WORDS.cancel}
          </button>
        </div>
      </div>
    </>
  )
}
