import type { ClientFrame } from "@onnu/protocol"
import { applyFrame } from "./apply-frame"
import { readServerFrame } from "./read-frame"
import { INITIAL_MODEL, type ConnectionStatus, type RoomModel } from "./room-model"
import {
  CLOSE_ROOM_NOT_FOUND,
  CLOSE_UNAUTHENTICATED,
  PENDING_TIMEOUT_MS,
  RECONNECT_FIRST_MS,
  RECONNECT_MAX_MS,
  TRY_AGAIN_MS,
  type Scheduler,
  type SocketLike,
} from "./room-socket"

// Frames that change the game or the room, so a second tap must wait for the answer.
const LOCKING_FRAMES: ReadonlySet<ClientFrame["type"]> = new Set([
  "move",
  "start",
  "set-rules",
  "rematch",
])

const FINAL_CLOSES = new Map<number, ConnectionStatus>([
  [CLOSE_UNAUTHENTICATED, "unknown-token"],
  [CLOSE_ROOM_NOT_FOUND, "room-not-found"],
])

type Options = {
  roomId: string
  token: string
  openSocket: (url: string) => SocketLike
  schedule: Scheduler
  url: string
}

// D48: owns the socket outside React. Every open sends hello, and that hello is the resync.
export class RoomConnection {
  private model: RoomModel = INITIAL_MODEL
  private readonly listeners = new Set<() => void>()
  private socket: SocketLike | null = null
  private open = false
  private attempt = 0
  private cancelTimer: (() => void) | null = null
  private cancelWatchdog: (() => void) | null = null
  private inFlight: ClientFrame["type"] | null = null
  private lastSent: ClientFrame | null = null
  private retried = false
  private disposed = false

  constructor(private readonly options: Options) {}

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  readonly getModel = (): RoomModel => this.model

  connect(): void {
    this.disposed = false
    this.attempt = 0
    this.openSocket()
  }

  // Refused while a locking frame is in flight, and while the socket is not open: a move is
  // never queued, so a reconnect can never send it twice.
  send(frame: ClientFrame): void {
    const locks = LOCKING_FRAMES.has(frame.type)
    if (!this.open || (locks && this.model.pending)) return
    this.write(frame)
    if (!locks) return
    this.inFlight = frame.type
    this.update({ ...this.model, pending: true })
    this.cancelWatchdog = this.options.schedule(() => {
      this.cancelWatchdog = null
      this.dropSocket()
    }, PENDING_TIMEOUT_MS)
  }

  // The page became visible or went back online: a frame still waiting is presumed lost.
  wake(): void {
    if (this.open && this.model.pending) this.dropSocket()
  }

  dispose(): void {
    this.disposed = true
    this.clearTimer()
    this.clearWatchdog()
    this.open = false
    this.socket?.close()
    this.socket = null
  }

  private openSocket(): void {
    const socket = this.options.openSocket(this.options.url)
    this.socket = socket
    socket.addEventListener("open", () => {
      if (socket !== this.socket) return
      this.open = true
      this.attempt = 0
      this.update({ ...this.model, status: "open" })
      this.write({ type: "hello", token: this.options.token })
    })
    socket.addEventListener("message", (event) => {
      if (socket === this.socket) this.receive(event.data)
    })
    socket.addEventListener("close", (event) => {
      if (socket === this.socket && !this.disposed) this.closed(event.code)
    })
  }

  private write(frame: ClientFrame): void {
    this.lastSent = frame
    this.retried = false
    this.socket?.send(JSON.stringify(frame))
  }

  private receive(data: unknown): void {
    const frame = readServerFrame(data)
    if (frame === null) return
    if (frame.type === "error" && frame.code === "try_again") {
      if (!this.retried) {
        this.retryLastSent()
        return
      }
      // A hello that failed twice has no room to show; start over with the normal backoff.
      if (this.lastSent?.type === "hello") {
        this.dropSocket()
        return
      }
    }
    // D11: the server answers set-rules with a room frame alone, so that frame is its answer.
    const answersRules = frame.type === "room" && this.inFlight === "set-rules"
    const next = applyFrame(this.model, frame)
    this.update(answersRules ? { ...next, pending: false } : next)
    if (!this.model.pending) this.settle()
  }

  private settle(): void {
    this.inFlight = null
    this.clearWatchdog()
  }

  // Treats the socket as closed now; its own close event, if it ever comes, is ignored.
  private dropSocket(): void {
    const socket = this.socket
    this.socket = null
    socket?.close()
    this.closed(undefined)
  }

  // D49: the server could not reach the Directory; the same frame goes once more.
  private retryLastSent(): void {
    const frame = this.lastSent
    if (frame === null) return
    this.retried = true
    this.cancelTimer = this.options.schedule(() => {
      this.cancelTimer = null
      if (!this.open) return
      this.socket?.send(JSON.stringify(frame))
    }, TRY_AGAIN_MS)
  }

  // A frame in flight was either applied or lost; the resync after the next hello shows
  // which, so the lock is lifted rather than left waiting for an answer that cannot come.
  private closed(code: number | undefined): void {
    this.open = false
    this.socket = null
    this.clearTimer()
    this.settle()
    const final = code === undefined ? undefined : FINAL_CLOSES.get(code)
    if (final !== undefined) {
      this.update({ ...this.model, status: final, pending: false })
      return
    }
    this.update({ ...this.model, status: "reconnecting", pending: false })
    const delay = Math.min(RECONNECT_FIRST_MS * 2 ** this.attempt, RECONNECT_MAX_MS)
    this.attempt++
    this.cancelTimer = this.options.schedule(() => {
      this.cancelTimer = null
      this.openSocket()
    }, delay)
  }

  private clearTimer(): void {
    this.cancelTimer?.()
    this.cancelTimer = null
  }

  private clearWatchdog(): void {
    this.cancelWatchdog?.()
    this.cancelWatchdog = null
  }

  private update(model: RoomModel): void {
    if (model === this.model) return
    this.model = model
    for (const listener of this.listeners) listener()
  }
}
