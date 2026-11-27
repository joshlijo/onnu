import type { ServerErrorCode } from "./errors"

// D35: returned once by POST /api/players. The token is never shown again.
export type PlayerCreated = { playerId: string; token: string }

// GET /api/me.
export type Me = { id: string; name: string; avatar: string }

// POST /api/rooms (D36).
export type RoomCreated = { roomId: string }

// Every HTTP failure body.
export type HttpError = { code: ServerErrorCode }

// GET /api/push-key (D72, A13): the VAPID public key, base64url of its raw point.
export type PushKey = { publicKey: string }

// PUT /api/push (D70): the browser's PushSubscription.toJSON(), without expirationTime.
export type PushSubscriptionBody = { endpoint: string; keys: { p256dh: string; auth: string } }

// POST /api/link-codes (D76): shown once on the first device, as a QR and as 4-4 text.
export type LinkCode = { code: string; expiresAt: number }

// POST /api/devices (D76): the code typed or scanned on the new device.
export type DeviceBody = { code: string }
