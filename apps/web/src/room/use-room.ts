import { useEffect, useMemo, useSyncExternalStore } from "react"
import type { ClientFrame } from "@onnu/protocol"
import { RoomConnection } from "./room-connection"
import { roomSocketUrl, type Scheduler, type SocketLike } from "./room-socket"
import type { RoomModel } from "./room-model"

// Narrows the browser WebSocket to the three events RoomConnection listens for.
function browserSocket(url: string): SocketLike {
  const socket = new WebSocket(url)
  return {
    send: (data) => {
      socket.send(data)
    },
    close: () => {
      socket.close()
    },
    addEventListener: (type, fn) => {
      if (type === "message") {
        socket.addEventListener("message", (event) => {
          const data: unknown = event.data
          fn({ data })
        })
      } else if (type === "close") {
        socket.addEventListener("close", (event) => {
          fn({ code: event.code })
        })
      } else {
        socket.addEventListener("open", () => {
          fn({})
        })
      }
    },
  }
}

function pageVisible(): boolean {
  return document.visibilityState === "visible"
}

const browserSchedule: Scheduler = (fn, ms) => {
  const id = window.setTimeout(fn, ms)
  return () => {
    window.clearTimeout(id)
  }
}

// D48: the connection lives outside React; the effect connects it and disposes it on cleanup,
// so StrictMode's second mount gets a fresh socket rather than a leaked one.
export function useRoom(
  roomId: string,
  token: string
): { model: RoomModel; send: (frame: ClientFrame) => void } {
  const connection = useMemo(
    () =>
      new RoomConnection({
        roomId,
        token,
        openSocket: browserSocket,
        schedule: browserSchedule,
        url: roomSocketUrl(window.location, roomId),
        visible: pageVisible,
      }),
    [roomId, token]
  )
  useEffect(() => {
    connection.connect()
    return () => {
      connection.dispose()
    }
  }, [connection])
  // A woken laptop or a restored network: a frame still waiting is presumed lost. D63: every
  // visibility change is also reported as presence.
  useEffect(() => {
    function wake(): void {
      if (document.visibilityState === "visible") connection.wake()
    }
    function report(): void {
      connection.setVisible(pageVisible())
      wake()
    }
    document.addEventListener("visibilitychange", report)
    window.addEventListener("online", wake)
    return () => {
      document.removeEventListener("visibilitychange", report)
      window.removeEventListener("online", wake)
    }
  }, [connection])
  const model = useSyncExternalStore(connection.subscribe, connection.getModel)
  return {
    model,
    send: (frame) => {
      connection.send(frame)
    },
  }
}
