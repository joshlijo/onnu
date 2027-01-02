import type { ReactNode } from "react"
import { HAND_SIZE_THAT_THROWS, type PlayerView } from "@onnu/rules"
import type { ClientFrame, MoveIntent, RoomFrame } from "@onnu/protocol"
import { moodFor } from "../avatars/mood"
import { pairWild } from "../content/words"
import { ActionBar } from "./action-bar"
import type { Lifted } from "./card-spots"
import { ColourPicker } from "./colour-picker"
import { ForcedPill } from "./forced-pill"
import { Hand } from "./hand"
import { NoticeCard } from "./notice-card"
import { OwnCharacter } from "./own-character"
import { pairWildCount, swapTargets, throwTarget } from "./play-steps"
import { SwapPicker } from "./swap-picker"
import { tableActions } from "./table-actions"
import { ThrowPicker } from "./throw-picker"
import { usePlayFlow } from "./use-play-flow"

type Props = {
  room: RoomFrame
  view: PlayerView
  send: (frame: ClientFrame) => void
  pending: boolean
  dealing: boolean
  arriving: ReadonlySet<string>
  crying: ReadonlySet<string>
  onLift?: (lifted: Lifted | null) => void
}

const NO_PLAYABLE: ReadonlySet<string> = new Set()
const UNKNOWN_NAME = "Player"

// The seat's own controls: the hand, the action bar, and the pop-ups a play or a notice
// needs (D57, D198, D206, D272).
export function SeatControls(props: Props): ReactNode {
  const { room, view, send, pending, dealing, arriving, crying, onLift } = props
  const actions = tableActions(view)
  const [notice] = view.notices

  function move(intent: MoveIntent): void {
    send({ type: "move", move: intent })
  }

  const flow = usePlayFlow(view, actions, move)
  const { step } = flow
  // D224: the notice opens once the cards it explains have landed; until then nothing is tapped.
  const waitingToRead = notice !== undefined && arriving.size > 0
  const locked = pending || dealing || waitingToRead || step !== null
  const playable = actions.myTurn ? new Set(view.playableCardIds) : NO_PLAYABLE

  // D290: a card still on its way is not named before it lands.
  const pairCount = dealing || arriving.size > 0 ? null : pairWildCount(view)

  const seatOf = (id: string) => room.seats.find((seat) => seat.id === id)
  const nameOf = (id: string) => seatOf(id)?.name ?? UNKNOWN_NAME
  // D233: you are at your own screen, so you are never asleep on it.
  const mood = moodFor({
    won: view.winner === view.me,
    crying: crying.has(view.me),
    away: false,
    turn: actions.myTurn,
  })

  return (
    <>
      {view.take !== null && actions.canTake ? <ForcedPill take={view.take} /> : null}
      {actions.myTurn ? (
        <p className="turn-pill" data-testid="my-turn">
          Your turn
        </p>
      ) : null}
      <div className="hand-seat">
        {pairCount === null ? null : (
          <p className="pair-wild" data-testid="pair-wild">
            {pairWild(pairCount)}
          </p>
        )}
        <OwnCharacter avatar={seatOf(view.me)?.avatar ?? ""} mood={mood} />
        <Hand
          arriving={arriving}
          cards={view.hand}
          playable={playable}
          locked={locked}
          onPlay={flow.tapCard}
          {...(onLift === undefined ? {} : { onLift })}
        />
      </div>
      <ActionBar
        actions={actions}
        stackCount={view.stack?.count ?? null}
        takeCount={view.take?.count ?? null}
        locked={locked}
        callArmed={flow.callArmed}
        onToggleCall={flow.toggleCall}
        onMove={move}
      />
      {step?.kind === "colour" ? (
        <ColourPicker onPick={flow.pickColour} onCancel={flow.cancel} />
      ) : null}
      {step?.kind === "throw" ? (
        <ThrowPicker
          cards={view.hand.filter((card) => card.id !== step.card.id)}
          targetName={nameOf(throwTarget(view))}
          // D206: from the smallest hand that throws, the throw leaves one card.
          canCall={view.hand.length === HAND_SIZE_THAT_THROWS}
          startsCalled={flow.callArmed}
          locked={pending}
          onThrow={(throwId, call) => {
            flow.finish({ throwId, call })
          }}
          onCancel={flow.cancel}
        />
      ) : null}
      {step?.kind === "swap" ? (
        <SwapPicker
          players={swapTargets(view)}
          seats={room.seats}
          startsCalled={flow.callArmed}
          locked={pending}
          onSwap={(swapWith, call) => {
            flow.finish({ swapWith, call })
          }}
          onCancel={flow.cancel}
        />
      ) : null}
      {notice === undefined || waitingToRead ? null : (
        <NoticeCard
          notice={notice}
          locked={pending}
          onOk={() => {
            move({ type: "ok" })
          }}
        />
      )}
    </>
  )
}
