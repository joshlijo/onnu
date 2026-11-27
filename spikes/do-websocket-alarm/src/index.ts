import { DurableObject } from "cloudflare:workers"

const ALARM_PREFIX = "alarm:"
const MIN_ALARM_DELAY_MS = 1000
const MAX_ALARM_DELAY_MS = 600_000
const UPGRADE_REQUIRED = 426
const SWITCHING_PROTOCOLS = 101

// Accepts only "alarm:<ms>" with a whole number of milliseconds in range.
function parseAlarmDelay(message: string): number | null {
  if (!message.startsWith(ALARM_PREFIX)) return null
  const text = message.slice(ALARM_PREFIX.length)
  if (!/^\d+$/.test(text)) return null
  const delay = Number(text)
  return delay >= MIN_ALARM_DELAY_MS && delay <= MAX_ALARM_DELAY_MS ? delay : null
}

export class SpikeRoom extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS alarm_log (fired_at INTEGER NOT NULL)")
  }

  override fetch(request: Request): Response {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected a WebSocket upgrade", { status: UPGRADE_REQUIRED })
    }
    const pair = new WebSocketPair()
    // Hibernation API: the runtime keeps the socket, not this instance.
    this.ctx.acceptWebSocket(pair[1])
    return new Response(null, { status: SWITCHING_PROTOCOLS, webSocket: pair[0] })
  }

  override async webSocketMessage(socket: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== "string") {
      socket.send("binary-ignored")
      return
    }
    if (message === "status") {
      socket.send(JSON.stringify({ alarms: this.alarmCount() }))
      return
    }
    const delay = parseAlarmDelay(message)
    if (delay !== null) {
      await this.ctx.storage.setAlarm(Date.now() + delay)
      socket.send("alarm-set")
      return
    }
    socket.send(`echo:${message}`)
  }

  override alarm(): void {
    this.ctx.storage.sql.exec("INSERT INTO alarm_log (fired_at) VALUES (?)", Date.now())
    for (const socket of this.ctx.getWebSockets()) {
      socket.send("alarm-fired")
    }
  }

  private alarmCount(): number {
    return this.ctx.storage.sql.exec<{ n: number }>("SELECT COUNT(*) AS n FROM alarm_log").one().n
  }
}

export default {
  fetch(request, env) {
    const url = new URL(request.url)
    return env.SPIKE_ROOM.get(env.SPIKE_ROOM.idFromName(url.pathname)).fetch(request)
  },
} satisfies ExportedHandler<Env>
