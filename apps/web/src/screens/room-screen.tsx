import { useEffect, type ReactNode } from "react"
import type { ClientFrame, Me } from "@onnu/protocol"
import { useFrameReport } from "../frame-times/use-frame-report"
import type { RoomModel } from "../room/room-model"
import { useRoom } from "../room/use-room"
import { TableScreen } from "../table/table-screen"
import { AlreadyOpenBanner } from "../ui/already-open-banner"
import { Toast } from "../ui/toast"
import { LobbyScreen } from "./lobby-screen"
import { RoomStatusScreen } from "./room-status-screen"

type Props = {
  roomId: string
  model: RoomModel
  me: Me
  send: (frame: ClientFrame) => void
  // D72: the pings button, shown in the lobby.
  pings?: ReactNode
}

// D301: the table shows a message itself, over its last-move line.
function showsTable({ room, state }: RoomModel): boolean {
  return room !== null && room.phase !== "lobby" && state !== null
}

type BodyProps = Props & { message: ReactNode }

function RoomBody({ roomId, model, me, send, pings, message }: BodyProps): ReactNode {
  const { room, state } = model
  // Nothing can be sent while the socket is down, so nothing should look tappable.
  const locked = model.pending || model.status !== "open"
  if (room === null) return <RoomStatusScreen kind="connecting" />
  if (room.phase === "lobby") {
    return <LobbyScreen room={room} me={me} send={send} pending={locked} pings={pings} />
  }
  // The room frame comes just before its state frame, so this lasts a moment at most.
  if (state === null) return <RoomStatusScreen kind="connecting" />
  return (
    <TableScreen
      roomId={roomId}
      room={room}
      state={state}
      me={me}
      send={send}
      pending={locked}
      message={message}
    />
  )
}

// D48, D49: picks the screen from the model. Pure, so it tests without a socket.
export function RoomScreen({ roomId, model, me, send, pings }: Props): ReactNode {
  if (model.status === "room-not-found") return <RoomStatusScreen kind="not-found" />
  const { error } = model
  // D49: a game already open elsewhere has a banner with a link in place of the message.
  const openRoomId = error?.code === "game_already_open" ? error.roomId : undefined
  const message = openRoomId === undefined ? <Toast error={error} /> : null
  return (
    <>
      {model.status === "reconnecting" ? (
        <p className="pill" role="status" data-testid="reconnecting">
          Reconnecting…
        </p>
      ) : null}
      {openRoomId === undefined ? null : <AlreadyOpenBanner roomId={openRoomId} />}
      {showsTable(model) ? null : message}
      <RoomBody roomId={roomId} model={model} me={me} send={send} pings={pings} message={message} />
    </>
  )
}

type RouteProps = {
  roomId: string
  token: string
  me: Me
  onUnknownToken: () => void
  pings?: ReactNode
}

// D48: close 4401 means the server no longer knows this device (D49).
export function RoomRoute({ roomId, token, me, onUnknownToken, pings }: RouteProps): ReactNode {
  const { model, send } = useRoom(roomId, token)
  useFrameReport(model.state, token)
  useEffect(() => {
    if (model.status === "unknown-token") onUnknownToken()
  }, [model.status, onUnknownToken])
  return <RoomScreen roomId={roomId} model={model} me={me} send={send} pings={pings} />
}
