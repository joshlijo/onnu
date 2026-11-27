import { useState, type ReactNode } from "react"
import { isWild, type Card, type PlayerView } from "@onnu/rules"
import type { ClientFrame, MemberSummary, MoveIntent, RoomFrame, StateFrame } from "@onnu/protocol"
import { ActionBar } from "./action-bar"
import { ColourPicker } from "./colour-picker"
import { Hand } from "./hand"
import { Opponents } from "./opponents"
import { Piles } from "./piles"
import { tableActions } from "./table-actions"

type Props = {
  room: RoomFrame
  state: StateFrame
  me: MemberSummary
  send: (frame: ClientFrame) => void
  pending: boolean
}

type SeatProps = Omit<Props, "state"> & { view: PlayerView }

const NO_PLAYABLE: ReadonlySet<string> = new Set()

// The seat's own controls: the hand, the action bar and the colour picker for a wild (D57).
function SeatControls({ view, send, pending }: SeatProps): ReactNode {
  const [choosingFor, setChoosingFor] = useState<Card | null>(null)
  const actions = tableActions(view)
  const playable = actions.myTurn ? new Set(view.playableCardIds) : NO_PLAYABLE

  function move(intent: MoveIntent): void {
    send({ type: "move", move: intent })
  }

  return (
    <>
      {actions.myTurn ? (
        <p className="turn-pill" data-testid="my-turn">
          Your turn
        </p>
      ) : null}
      <Hand
        cards={view.hand}
        playable={playable}
        locked={pending || choosingFor !== null}
        onPlay={(card) => {
          if (isWild(card)) setChoosingFor(card)
          else move({ type: "play", cardId: card.id })
        }}
      />
      <ActionBar
        actions={actions}
        stackCount={view.stack?.count ?? null}
        locked={pending}
        onMove={move}
      />
      {choosingFor === null ? null : (
        <ColourPicker
          onPick={(colour) => {
            setChoosingFor(null)
            move({ type: "play", cardId: choosingFor.id, colour })
          }}
          onCancel={() => {
            setChoosingFor(null)
          }}
        />
      )}
    </>
  )
}

// D23: opponents on top, the piles in the middle, then the hand and the action bar.
export function TableScreen({ room, state, me, send, pending }: Props): ReactNode {
  const seat = state.role === "seat" ? state.view : null
  return (
    <main className="table" data-testid="table">
      <Opponents view={state.view} seats={room.seats} me={seat === null ? null : me.id} />
      <Piles view={state.view} />
      {seat === null ? null : (
        <SeatControls room={room} view={seat} me={me} send={send} pending={pending} />
      )}
    </main>
  )
}
