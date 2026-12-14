import { useState, type ReactNode } from "react"
import {
  HAND_SIZE_THAT_THROWS,
  type Card,
  type CardId,
  type Colour,
  type PlayerView,
} from "@onnu/rules"
import type { ClientFrame, MoveIntent, RoomFrame } from "@onnu/protocol"
import { moodFor } from "../avatars/mood"
import { ActionBar } from "./action-bar"
import { ColourPicker } from "./colour-picker"
import { ForcedPill } from "./forced-pill"
import { Hand } from "./hand"
import { NoticeCard } from "./notice-card"
import { OwnCharacter } from "./own-character"
import { needsColour, needsThrow, throwTarget } from "./play-steps"
import { tableActions } from "./table-actions"
import { ThrowPicker } from "./throw-picker"

type Props = {
  room: RoomFrame
  view: PlayerView
  send: (frame: ClientFrame) => void
  pending: boolean
  dealing: boolean
  arriving: ReadonlySet<string>
  crying: ReadonlySet<string>
}

const NO_PLAYABLE: ReadonlySet<string> = new Set()
const UNKNOWN_NAME = "Player"

type PlayExtras = { colour?: Colour; throwId?: CardId; call?: boolean }

// The seat's own controls: the hand, the action bar, and the pop-ups a play or a notice
// needs (D57, D198, D206).
export function SeatControls(props: Props): ReactNode {
  const { room, view, send, pending, dealing, arriving, crying } = props
  const [choosingFor, setChoosingFor] = useState<Card | null>(null)
  const [throwing, setThrowing] = useState<{ card: Card; colour: Colour } | null>(null)
  const [callArmed, setCallArmed] = useState(false)
  const actions = tableActions(view)
  const [notice] = view.notices
  // D118: a hand that is no longer two cards, or a turn that left, drops the arming.
  if (callArmed && !actions.canArmCall) setCallArmed(false)
  // A throw picked for a turn that is over would only be refused.
  if (throwing !== null && !actions.myTurn) setThrowing(null)
  // The same for the colour picker: a game can end while it is open.
  if (choosingFor !== null && !actions.myTurn) setChoosingFor(null)
  // D224: the notice opens once the cards it explains have landed; until then nothing is tapped.
  const waitingToRead = notice !== undefined && arriving.size > 0
  const locked = pending || dealing || waitingToRead || choosingFor !== null || throwing !== null
  const playable = actions.myTurn ? new Set(view.playableCardIds) : NO_PLAYABLE

  function move(intent: MoveIntent): void {
    send({ type: "move", move: intent })
  }

  // D118: an armed toggle rides on the next play, wild or not. It is not cleared here: an
  // accepted play moves the turn on, which drops it above, and a refused play keeps it.
  function play(cardId: CardId, { colour, throwId, call }: PlayExtras = {}): void {
    const intent: Extract<MoveIntent, { type: "play" }> = { type: "play", cardId }
    if (colour !== undefined) intent.colour = colour
    if (throwId !== undefined) intent.throwId = throwId
    if (callArmed || call === true) intent.call = true
    move(intent)
  }

  function pickColour(card: Card, colour: Colour): void {
    setChoosingFor(null)
    if (needsThrow(card, view)) setThrowing({ card, colour })
    else play(card.id, { colour })
  }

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
        <OwnCharacter avatar={seatOf(view.me)?.avatar ?? ""} mood={mood} />
        <Hand
          arriving={arriving}
          cards={view.hand}
          playable={playable}
          locked={locked}
          onPlay={(card) => {
            if (needsColour(card, view)) setChoosingFor(card)
            else play(card.id)
          }}
        />
      </div>
      <ActionBar
        actions={actions}
        stackCount={view.stack?.count ?? null}
        takeCount={view.take?.count ?? null}
        locked={locked}
        callArmed={callArmed}
        onToggleCall={() => {
          setCallArmed((armed) => !armed)
        }}
        onMove={move}
      />
      {choosingFor === null ? null : (
        <ColourPicker
          onPick={(colour) => {
            pickColour(choosingFor, colour)
          }}
          onCancel={() => {
            setChoosingFor(null)
          }}
        />
      )}
      {throwing === null ? null : (
        <ThrowPicker
          cards={view.hand.filter((card) => card.id !== throwing.card.id)}
          targetName={nameOf(throwTarget(view))}
          // D206: from the smallest hand that throws, the throw leaves one card.
          canCall={view.hand.length === HAND_SIZE_THAT_THROWS}
          locked={pending}
          onThrow={(throwId, call) => {
            setThrowing(null)
            play(throwing.card.id, { colour: throwing.colour, throwId, call })
          }}
          onCancel={() => {
            setThrowing(null)
          }}
        />
      )}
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
