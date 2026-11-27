import type { Scheduler, SocketLike } from "../src/room/room-socket"

type Listener = (event: { data?: unknown; code?: number }) => void

export class FakeSocket implements SocketLike {
  readonly sent: unknown[] = []
  closed = false
  private readonly listeners = new Map<string, Listener[]>()

  constructor(readonly url: string) {}

  send(data: string): void {
    this.sent.push(JSON.parse(data))
  }

  close(): void {
    this.closed = true
  }

  addEventListener(type: "open" | "message" | "close", fn: Listener): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn])
  }

  emit(type: "open" | "message" | "close", event: { data?: unknown; code?: number } = {}): void {
    for (const fn of this.listeners.get(type) ?? []) fn(event)
  }

  receive(frame: unknown): void {
    this.emit("message", { data: JSON.stringify(frame) })
  }
}

type Job = { fn: () => void; ms: number; cancelled: boolean }

// Timers run only when the test says so, so no real time passes.
export class ManualScheduler {
  readonly jobs: Job[] = []

  readonly schedule: Scheduler = (fn, ms) => {
    const job: Job = { fn, ms, cancelled: false }
    this.jobs.push(job)
    return () => {
      job.cancelled = true
    }
  }

  pending(): Job[] {
    return this.jobs.filter((job) => !job.cancelled)
  }

  // Runs the oldest live job with this delay, so a test can pick one timer among several.
  runDelay(ms: number): boolean {
    const job = this.pending().find((pending) => pending.ms === ms)
    if (job === undefined) return false
    job.cancelled = true
    job.fn()
    return true
  }

  // Runs the oldest live job and returns its delay.
  runNext(): number | undefined {
    const job = this.pending()[0]
    if (job === undefined) return undefined
    job.cancelled = true
    job.fn()
    return job.ms
  }
}
