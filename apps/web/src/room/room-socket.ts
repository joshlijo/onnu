// D48: what RoomConnection needs from a socket and a clock, injected so tests need neither.
export type SocketLike = {
  send(data: string): void
  close(): void
  addEventListener(
    type: "open" | "message" | "close",
    fn: (event: { data?: unknown; code?: number }) => void
  ): void
}

// Runs fn after ms and returns a cancel function. Injected so tests need no real timers.
export type Scheduler = (fn: () => void, ms: number) => () => void

export const RECONNECT_FIRST_MS = 500
export const RECONNECT_MAX_MS = 8000
export const TRY_AGAIN_MS = 1000
// A locking frame with no answer by then means the socket is dead (a closed laptop lid, a
// changed network) even though the browser has not fired close yet.
export const PENDING_TIMEOUT_MS = 5000
// A15: while the page is visible, a heartbeat the server's runtime answers without waking the
// Room. Copies of apps/server/src/constants.ts (D44 keeps @onnu/protocol types-only); the
// server treats 90 s of silence as away, so 30 s leaves room for two lost beats.
export const HEARTBEAT_MS = 30_000
// A beat unanswered for this long reconnects.
export const PONG_TIMEOUT_MS = 6000
export const HEARTBEAT_FRAME = '{"type":"ping"}'
export const CLOSE_UNAUTHENTICATED = 4401
export const CLOSE_ROOM_NOT_FOUND = 4404

export function roomSocketUrl(
  location: { protocol: string; host: string },
  roomId: string
): string {
  const scheme = location.protocol === "https:" ? "wss:" : "ws:"
  return `${scheme}//${location.host}/api/rooms/${roomId}/ws`
}
