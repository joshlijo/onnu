import type { ForcedReason } from "@onnu/rules"

// D67, D71: what a Room asks the Directory to send. Codes only; the service worker turns
// them into words from content, so no personal words and no hand reach a push service.
export type PingKind = "turn" | "reminder" | "ending"

export type PingPayload = {
  kind: PingKind
  roomId: string
  // The mover's name on a turn ping, else null.
  actorName: string | null
  // When the game expires, on an ending ping (or a held ping it rode along on), else null.
  expiresAt: number | null
  // D201: on a turn ping with cards waiting, what hit you and how many. Never a card id.
  take: { reason: ForcedReason; count: number } | null
}
