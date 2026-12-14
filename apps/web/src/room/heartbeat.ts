import { HEARTBEAT_FRAME, HEARTBEAT_MS, PONG_TIMEOUT_MS, type Scheduler } from "./room-socket"

// A15: a beat every HEARTBEAT_MS while started. The server's runtime answers it without
// waking the Room; 90 s of silence from a visible page reads as away. A beat nothing
// answers means the socket is half open: the browser may not say so for minutes.
export class Heartbeat {
  private cancel: (() => void) | null = null
  private cancelDeadline: (() => void) | null = null

  constructor(
    private readonly schedule: Scheduler,
    private readonly send: (frame: string) => void,
    private readonly silent: () => void
  ) {}

  start(): void {
    this.stop()
    this.arm()
  }

  // Schedules the next beat, leaving a wait for the last one's answer running.
  private arm(): void {
    this.cancel = this.schedule(() => {
      this.cancel = null
      this.probe()
      this.arm()
    }, HEARTBEAT_MS)
  }

  // Sends one beat now and waits for any frame back.
  probe(): void {
    this.send(HEARTBEAT_FRAME)
    this.cancelDeadline ??= this.schedule(() => {
      this.cancelDeadline = null
      this.silent()
    }, PONG_TIMEOUT_MS)
  }

  heard(): void {
    this.cancelDeadline?.()
    this.cancelDeadline = null
  }

  stop(): void {
    this.cancel?.()
    this.cancel = null
    this.heard()
  }
}
