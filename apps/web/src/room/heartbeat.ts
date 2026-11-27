import { HEARTBEAT_FRAME, HEARTBEAT_MS, type Scheduler } from "./room-socket"

// A15: a beat every HEARTBEAT_MS while started. The server's runtime answers it without
// waking the Room; 90 s of silence from a visible page reads as away.
export class Heartbeat {
  private cancel: (() => void) | null = null

  constructor(
    private readonly schedule: Scheduler,
    private readonly send: (frame: string) => void
  ) {}

  start(): void {
    this.stop()
    this.cancel = this.schedule(() => {
      this.cancel = null
      this.send(HEARTBEAT_FRAME)
      this.start()
    }, HEARTBEAT_MS)
  }

  stop(): void {
    this.cancel?.()
    this.cancel = null
  }
}
