import { useState, type ReactNode } from "react"
import { isWild, MAX_PLAYERS, type Card, type PlayerView } from "@onnu/rules"
import type { ClientFrame, Me, MoveIntent, RoomFrame, StateFrame } from "@onnu/protocol"
import { TableScene } from "../scene/table-scene"
import { useTimeOfDay } from "../scene/use-time-of-day"
import { CornerMenu } from "../ui/corner-menu"
import { ActionBar } from "./action-bar"
import { ColourPicker } from "./colour-picker"
import { Hand } from "./hand"
import { LastMove } from "./last-move"
import { Opponents } from "./opponents"
import { Piles } from "./piles"
import { ResultOverlay } from "./result-overlay"
import { SpectatorPill } from "./spectator-pill"
import { tableActions } from "./table-actions"

type Props = {
  room: RoomFrame
  state: StateFrame
  me: Me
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
        locked={pending || choosingFor !== null}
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

// D23: opponents on top, the piles in the middle, then the hand and the action bar, on the day
// or night scene (D22). A finished game keeps its last board under the result (D60).
export function TableScreen({ room, state, me, send, pending }: Props): ReactNode {
  const mode = useTimeOfDay()
  const seat = state.role === "seat" ? state.view : null
  const viewer = seat === null ? null : me.id
  const finished = state.view.status === "finished"
  return (
    <main className={`table table-${mode}`} data-testid="table" data-seq={state.seq}>
      <TableScene mode={mode} />
      <CornerMenu
        canEnd={room.hostId === me.id && room.phase === "playing"}
        locked={pending}
        onEnd={() => {
          send({ type: "end-game" })
        }}
      />
      <Opponents view={state.view} seats={room.seats} me={viewer} />
      <div className="table-centre">
        <Piles view={state.view} />
        <LastMove state={state} room={room} viewer={viewer} />
      </div>
      {seat === null ? (
        <SpectatorPill full={room.seats.length >= MAX_PLAYERS} />
      ) : (
        <SeatControls room={room} view={seat} me={me} send={send} pending={pending} />
      )}
      {finished ? (
        <ResultOverlay
          view={state.view}
          room={room}
          viewer={viewer}
          canRematch={seat !== null && room.phase === "finished" && !pending}
          onRematch={() => {
            send({ type: "rematch" })
          }}
        />
      ) : null}
    </main>
  )
}
