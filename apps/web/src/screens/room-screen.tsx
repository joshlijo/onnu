import { useEffect, type ReactNode } from "react"
import type { ClientFrame, Me } from "@onnu/protocol"
import { renameRoom } from "../pet-names"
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

function RoomBody({ roomId, model, me, send, pings }: Props): ReactNode {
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
    <TableScreen roomId={roomId} room={room} state={state} me={me} send={send} pending={locked} />
  )
}

// D48, D49: picks the screen from the model. Pure, so it tests without a socket.
export function RoomScreen({ roomId, model, me, send, pings }: Props): ReactNode {
  if (model.status === "room-not-found") return <RoomStatusScreen kind="not-found" />
  const { error } = model
  return (
    <>
      {model.status === "reconnecting" ? (
        <p className="pill" role="status" data-testid="reconnecting">
          Reconnecting…
        </p>
      ) : null}
      {error?.code === "game_already_open" && error.roomId !== undefined ? (
        <AlreadyOpenBanner roomId={error.roomId} />
      ) : (
        <Toast error={error} />
      )}
      <RoomBody roomId={roomId} model={model} me={me} send={send} pings={pings} />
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
  useEffect(() => {
    if (model.status === "unknown-token") onUnknownToken()
  }, [model.status, onUnknownToken])
  // D195: renamed once here, so the lobby, the table and the result card all agree.
  const named = model.room === null ? model : { ...model, room: renameRoom(model.room, me.pair) }
  return <RoomScreen roomId={roomId} model={named} me={me} send={send} pings={pings} />
}
