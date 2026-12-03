import { isRecord, type PlayerId } from "@onnu/rules"
import { LIVE_WITHIN_MS } from "./constants"

// The hibernation attachment: who proved their token on this socket (D35), whether its page
// is visible (D63), and when it last sent a frame (A15).
export type Session = { playerId: PlayerId; visible: boolean; seenAt: number }

export function sessionOf(socket: WebSocket): Session | null {
  const value: unknown = socket.deserializeAttachment()
  if (!isRecord(value) || typeof value.playerId !== "string") return null
  const seenAt = typeof value.seenAt === "number" ? value.seenAt : 0
  return { playerId: value.playerId, visible: value.visible === true, seenAt }
}

// Kept by the runtime with the socket, so it survives hibernation.
export function saveSession(socket: WebSocket, session: Session): void {
  socket.serializeAttachment(session)
}

// A15: a visible page counts only while it shows signs of life: a frame of its own, or a
// heartbeat the runtime answered. Wi-Fi that drops sends no close, so silence means away.
export function isLive(session: Session, heartbeatAt: Date | null, now: number): boolean {
  const lastSign = Math.max(session.seenAt, heartbeatAt?.getTime() ?? 0)
  return session.visible && now - lastSign <= LIVE_WITHIN_MS
}

// Only sockets that proved a token hear anything about the room. A socket being closed can
// still be listed by getWebSockets, so it is left out by name.
export function sessions(
  ctx: DurableObjectState,
  closing?: WebSocket
): { socket: WebSocket; session: Session }[] {
  return ctx.getWebSockets().flatMap((socket) => {
    const session = socket === closing ? null : sessionOf(socket)
    return session === null ? [] : [{ socket, session }]
  })
}

// D63: a player is here while any of their authenticated sockets has a visible page. A
// closed socket is away, so a phone that kills the tab without a visibilitychange is away.
export function herePlayers(
  ctx: DurableObjectState,
  now: number,
  closing?: WebSocket
): Set<PlayerId> {
  const here = new Set<PlayerId>()
  for (const { socket, session } of sessions(ctx, closing)) {
    if (isLive(session, ctx.getWebSocketAutoResponseTimestamp(socket), now)) {
      here.add(session.playerId)
    }
  }
  return here
}

export function samePlayers(first: Set<PlayerId>, second: Set<PlayerId>): boolean {
  return first.size === second.size && [...first].every((id) => second.has(id))
}
