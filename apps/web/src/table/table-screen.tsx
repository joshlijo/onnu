import { useRef, type ReactNode } from "react"
import { MAX_PLAYERS, type SpectatorView } from "@onnu/rules"
import type { ClientFrame, GameEvent, Me, RoomFrame, StateFrame } from "@onnu/protocol"
import { PlaceScene } from "../places/place-scene"
import { useSceneShape } from "../places/scene-shape"
import { useSceneClock } from "../places/use-scene-clock"
import { useSceneReady } from "../places/use-scene-ready"
import { CornerMenu } from "../ui/corner-menu"
import { deckHint } from "./deck"
import { DealLayer } from "./deal-layer"
import { dealDurationMs, dealLandedMs, dealOrder } from "./deal-order"
import { useCrying } from "./use-crying"
import { useDeal } from "./use-deal"
import { useLiveFlights } from "./use-live-flights"
import { useSkipTap } from "./use-skip-tap"
import type { Lifted } from "./card-spots"
import { ChappalMarker } from "./chappal-marker"
import { FlightLayer } from "./flight-layer"
import type { Anchor } from "./flights"
import { LastMove } from "./last-move"
import { PileFlightPiece } from "./pile-flight"
import { usePileFlow } from "./use-pile-flow"
import { Opponents } from "./opponents"
import { Piles } from "./piles"
import { ResultOverlay } from "./result-overlay"
import { SeatControls } from "./seat-controls"
import { SpectatorPill } from "./spectator-pill"
import { tableActions } from "./table-actions"

type Props = {
  roomId: string
  room: RoomFrame
  state: StateFrame
  me: Me
  send: (frame: ClientFrame) => void
  pending: boolean
  /** D301: why a move was refused, shown over the last-move line. */
  message?: ReactNode
  /** The device clock unless a test fixes the day and hour. */
  now?: () => Date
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
export function TableScreen({
  roomId,
  room,
  state,
  me,
  send,
  pending,
  message,
  now,
}: Props): ReactNode {
  const { place, band } = useSceneClock(now)
  const shape = useSceneShape()
  const seat = state.role === "seat" ? state.view : null
  const viewer = seat === null ? null : me.id
  const finished = state.view.status === "finished"
  const { players } = state.view
  const totalCards = players.reduce((sum, player) => sum + player.cardCount, 0)
  const scene = useSceneReady()
  const { dealing, cardsMoving, handShown, skip } = useDeal({
    roomId,
    game: state.game,
    status: state.view.status,
    seq: state.seq,
    ready: scene.ready,
    durationMs: dealDurationMs(totalCards),
    handRevealMs: dealLandedMs(totalCards),
  })
  const skipTap = useSkipTap(dealing, skip)
  const live = useLiveFlights(state, viewer)
  const lifted = useRef<Lifted | null>(null)
  const pile = usePileFlow(state, live.pileFlight)
  // D286: the winning card lands in full view before the result covers the pile.
  const resultShown = finished && pile.flying.length === 0
  const crying = useCrying(state)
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
      <PlaceScene place={place} band={band} shape={shape} onShown={scene.onShown} />
      <CornerMenu
        canEnd={room.hostId === me.id && room.phase === "playing"}
        locked={pending}
        onEnd={() => {
          send({ type: "end-game" })
        }}
      />
      <FlightLayer key={state.seq} flights={live.flights} faces={live.faces} />
      <div className="flight-layer" aria-hidden="true">
        {pile.flying.map(({ key, card, flight }) => (
          <PileFlightPiece
            key={key}
            flight={flight}
            card={card}
            lifted={lifted}
            onLanded={() => {
              pile.land(key)
            }}
          />
        ))}
      </div>
      {cardsMoving ? (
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
      <Opponents view={state.view} seats={room.seats} me={viewer} crying={crying} />
      <div className="table-centre">
        <Piles
          view={state.view}
          hint={seat !== null && deckHint(tableActions(seat), seat)}
          top={pile.top}
          under={pile.under}
        />
        <div className="last-move-spot">
          <LastMove state={state} room={room} viewer={viewer} />
          {message}
        </div>
      </div>
      {seat === null ? (
        <SpectatorPill full={room.seats.length >= MAX_PLAYERS} />
      ) : (
        <SeatControls
          room={room}
          view={seat}
          send={send}
          pending={pending}
          dealing={dealing}
          arriving={live.arriving}
          crying={crying}
          onLift={(card) => {
            lifted.current = card
          }}
        />
      )}
      {resultShown ? (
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
