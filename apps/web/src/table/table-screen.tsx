import { useState, type ReactNode } from "react"
import {
  isWild,
  MAX_PLAYERS,
  type Card,
  type Colour,
  type PlayerView,
  type SpectatorView,
} from "@onnu/rules"
import type { ClientFrame, GameEvent, Me, MoveIntent, RoomFrame, StateFrame } from "@onnu/protocol"
import { PlaceScene } from "../places/place-scene"
import { useSceneShape } from "../places/scene-shape"
import { useSceneClock } from "../places/use-scene-clock"
import { CornerMenu } from "../ui/corner-menu"
import { ActionBar } from "./action-bar"
import { ColourPicker } from "./colour-picker"
import { deckHint } from "./deck"
import { DealLayer } from "./deal-layer"
import { dealDurationMs, dealLandedMs, dealOrder } from "./deal-order"
import { useDeal } from "./use-deal"
import { useLiveFlights } from "./use-live-flights"
import { useSkipTap } from "./use-skip-tap"
import { ChappalMarker } from "./chappal-marker"
import { FlightLayer } from "./flight-layer"
import type { Anchor } from "./flights"
import { Hand } from "./hand"
import { LastMove } from "./last-move"
import { Opponents } from "./opponents"
import { Piles } from "./piles"
import { ResultOverlay } from "./result-overlay"
import { SpectatorPill } from "./spectator-pill"
import { tableActions } from "./table-actions"

type Props = {
  roomId: string
  room: RoomFrame
  state: StateFrame
  me: Me
  send: (frame: ClientFrame) => void
  pending: boolean
  /** The device clock unless a test fixes the day and hour. */
  now?: () => Date
}

type SeatProps = Omit<Props, "state" | "roomId" | "now"> & {
  view: PlayerView
  dealing: boolean
  arriving: ReadonlySet<string>
}

const NO_PLAYABLE: ReadonlySet<string> = new Set()

// The seat's own controls: the hand, the action bar and the colour picker for a wild (D57).
function SeatControls({ view, send, pending, dealing, arriving }: SeatProps): ReactNode {
  const [choosingFor, setChoosingFor] = useState<Card | null>(null)
  const [callArmed, setCallArmed] = useState(false)
  const actions = tableActions(view)
  // D118: a hand that is no longer two cards, or a turn that left, drops the arming.
  if (callArmed && !actions.canArmCall) setCallArmed(false)
  const locked = pending || dealing || choosingFor !== null
  const playable = actions.myTurn ? new Set(view.playableCardIds) : NO_PLAYABLE

  function move(intent: MoveIntent): void {
    send({ type: "move", move: intent })
  }

  // D118: an armed toggle rides on the next play, wild or not. It is not cleared here: an
  // accepted play moves the turn on, which drops it above, and a refused play keeps it.
  function play(cardId: string, colour?: Colour): void {
    const intent: Extract<MoveIntent, { type: "play" }> = { type: "play", cardId }
    if (colour !== undefined) intent.colour = colour
    if (callArmed) intent.call = true
    move(intent)
  }

  return (
    <>
      {actions.myTurn ? (
        <p className="turn-pill" data-testid="my-turn">
          Your turn
        </p>
      ) : null}
      <Hand
        arriving={arriving}
        cards={view.hand}
        playable={playable}
        locked={locked}
        onPlay={(card) => {
          if (isWild(card)) setChoosingFor(card)
          else play(card.id)
        }}
      />
      <ActionBar
        actions={actions}
        stackCount={view.stack?.count ?? null}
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
            setChoosingFor(null)
            play(choosingFor.id, colour)
          }}
          onCancel={() => {
            setChoosingFor(null)
          }}
        />
      )}
    </>
  )
}

// D103: the chappal stands by the player whose turn it is; a finished game has none.
function turnAnchor(view: SpectatorView, viewer: string | null): Anchor | null {
  if (view.status !== "playing") return null
  return view.turn === viewer ? { kind: "hand" } : { kind: "seat", playerId: view.turn }
}

function isAddiVenumaPlay(event: GameEvent | null): boolean {
  return event?.kind === "played" && event.card.kind === "addi-venuma"
}

// D23: opponents on top, the piles in the middle, then the hand and the action bar, on today's
// place in the current band (D121, D122). A finished game keeps its last board under the result
// (D60).
export function TableScreen({ roomId, room, state, me, send, pending, now }: Props): ReactNode {
  const { place, band } = useSceneClock(now)
  const shape = useSceneShape()
  const seat = state.role === "seat" ? state.view : null
  const viewer = seat === null ? null : me.id
  const finished = state.view.status === "finished"
  const { players } = state.view
  const totalCards = players.reduce((sum, player) => sum + player.cardCount, 0)
  const { dealing, handShown, skip } = useDeal({
    roomId,
    game: state.game,
    status: state.view.status,
    seq: state.seq,
    durationMs: dealDurationMs(totalCards),
    handRevealMs: dealLandedMs(totalCards),
  })
  const skipTap = useSkipTap(dealing, skip)
  const live = useLiveFlights(state, viewer)
  const turn = turnAnchor(state.view, viewer)
  return (
    <main
      className={`table table-${band}`}
      data-testid="table"
      data-seq={state.seq}
      data-dealing={dealing ? "true" : undefined}
      data-hand-shown={handShown ? "true" : undefined}
      {...skipTap}
    >
      <PlaceScene place={place} band={band} shape={shape} />
      <CornerMenu
        canEnd={room.hostId === me.id && room.phase === "playing"}
        locked={pending}
        onEnd={() => {
          send({ type: "end-game" })
        }}
      />
      <FlightLayer key={state.seq} flights={live.flights} faces={live.faces} />
      {dealing ? (
        <DealLayer
          order={dealOrder(players, state.view.turn, state.view.direction)}
          viewer={viewer}
          topCard={state.view.topCard}
          turn={turn}
        />
      ) : null}
      <ChappalMarker
        turn={dealing ? null : turn}
        spinKey={isAddiVenumaPlay(state.event) ? state.seq : null}
        seq={state.seq}
      />
      <Opponents view={state.view} seats={room.seats} me={viewer} />
      <div className="table-centre">
        <Piles
          view={state.view}
          game={state.game}
          hint={seat !== null && deckHint(tableActions(seat), seat)}
          holdMs={live.holdMs}
        />
        <LastMove state={state} room={room} viewer={viewer} />
      </div>
      {seat === null ? (
        <SpectatorPill full={room.seats.length >= MAX_PLAYERS} />
      ) : (
        <SeatControls
          room={room}
          view={seat}
          me={me}
          send={send}
          pending={pending}
          dealing={dealing}
          arriving={live.arriving}
        />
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
