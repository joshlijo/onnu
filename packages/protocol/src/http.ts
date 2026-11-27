import type { ServerErrorCode } from "./errors"

// D35: returned once by POST /api/players. The token is never shown again.
export type PlayerCreated = { playerId: string; token: string }

// GET /api/me.
export type Me = { id: string; name: string; avatar: string }

// POST /api/rooms (D36).
export type RoomCreated = { roomId: string }

// Every HTTP failure body.
export type HttpError = { code: ServerErrorCode }
