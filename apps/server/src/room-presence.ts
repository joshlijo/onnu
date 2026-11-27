import { isRecord, type PlayerId } from "@onnu/rules"

// The hibernation attachment: who proved their token on this socket (D35), and whether its
// page is visible (D63).
export type Session = { playerId: PlayerId; visible: boolean }

export function sessionOf(socket: WebSocket): Session | null {
  const value: unknown = socket.deserializeAttachment()
  if (!isRecord(value) || typeof value.playerId !== "string") return null
  return { playerId: value.playerId, visible: value.visible === true }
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
export function herePlayers(ctx: DurableObjectState, closing?: WebSocket): Set<PlayerId> {
  const here = new Set<PlayerId>()
  for (const { session } of sessions(ctx, closing)) {
    if (session.visible) here.add(session.playerId)
  }
  return here
}

export function samePlayers(first: Set<PlayerId>, second: Set<PlayerId>): boolean {
  return first.size === second.size && [...first].every((id) => second.has(id))
}
