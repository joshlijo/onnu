import type { ClientFrame } from "@onnu/protocol"
import { applyFrame } from "./apply-frame"
import { readServerFrame } from "./read-frame"
import { INITIAL_MODEL, type RoomModel } from "./room-model"
import { FINAL_CLOSES, LOCKING_FRAMES, reconnectDelay } from "./connection-policy"
import { Heartbeat } from "./heartbeat"
import { PENDING_TIMEOUT_MS, TRY_AGAIN_MS, type Scheduler, type SocketLike } from "./room-socket"

type Options = {
  roomId: string
  token: string
  openSocket: (url: string) => SocketLike
  schedule: Scheduler
  url: string
  // D63: whether the page is visible right now.
  visible: () => boolean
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
  // Until the hello is answered the server has no session, and closes on any other frame.
  private answered = false
  // D63: the visibility this socket last reported, or null until its hello is answered.
  private reported: boolean | null = null
  private readonly heartbeat: Heartbeat

  constructor(private readonly options: Options) {
    this.heartbeat = new Heartbeat(
      options.schedule,
      (frame) => {
        this.socket?.send(frame)
      },
      () => {
        this.dropSocket()
      }
    )
  }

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

  // Refused while a locking frame is in flight, and until the socket's hello is answered: a
  // move is never queued, so a reconnect can never send it twice.
  send(frame: ClientFrame): void {
    const locks = LOCKING_FRAMES.has(frame.type)
    if (!this.answered || (locks && this.model.pending)) return
    this.write(frame)
    if (!locks) return
    this.inFlight = frame.type
    this.update({ ...this.model, pending: true })
    this.cancelWatchdog = this.options.schedule(() => {
      this.cancelWatchdog = null
      this.dropSocket()
    }, PENDING_TIMEOUT_MS)
  }

  // D63: presence never locks and is never queued; a socket whose hello is not yet answered
  // reports the current visibility once it is.
  setVisible(visible: boolean): void {
    if (!this.open || this.reported === null || this.reported === visible) return
    this.reportPresence(visible)
  }

  // The page became visible or went back online: a frame still waiting is presumed lost,
  // and an idle socket has to prove it is still there.
  wake(): void {
    if (!this.open) return
    if (this.model.pending) this.dropSocket()
    else if (this.answered) this.heartbeat.probe()
  }

  dispose(): void {
    this.disposed = true
    this.heartbeat.stop()
    this.clearTimer()
    this.clearWatchdog()
    this.open = false
    this.answered = false
    this.socket?.close()
    this.socket = null
  }

  private openSocket(): void {
    const socket = this.options.openSocket(this.options.url)
    this.socket = socket
    socket.addEventListener("open", () => {
      if (socket !== this.socket) return
      this.open = true
      this.answered = false
      this.reported = null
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

  // Sent past write(), so a try_again never re-sends a presence frame.
  private reportPresence(visible: boolean): void {
    this.reported = visible
    this.socket?.send(JSON.stringify({ type: "presence", visible }))
    // A15: only a visible page beats.
    if (visible) this.heartbeat.start()
    else this.heartbeat.stop()
  }

  private write(frame: ClientFrame): void {
    this.lastSent = frame
    this.retried = false
    this.socket?.send(JSON.stringify(frame))
  }

  private receive(data: unknown): void {
    this.heartbeat.heard()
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
    if (frame.type === "room" || frame.type === "state") this.answered = true
    // D63: a room frame proves the hello landed, so the session can take a presence frame.
    if (frame.type === "room" && this.reported === null) this.reportPresence(this.options.visible())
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
    this.answered = false
    this.socket = null
    this.reported = null
    this.heartbeat.stop()
    this.clearTimer()
    this.settle()
    const final = code === undefined ? undefined : FINAL_CLOSES.get(code)
    if (final !== undefined) {
      this.update({ ...this.model, status: final, pending: false })
      return
    }
    this.update({ ...this.model, status: "reconnecting", pending: false })
    const delay = reconnectDelay(this.attempt)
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
