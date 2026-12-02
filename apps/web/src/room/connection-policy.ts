import type { ClientFrame } from "@onnu/protocol"
import type { ConnectionStatus } from "./room-model"
import {
  CLOSE_ROOM_NOT_FOUND,
  CLOSE_UNAUTHENTICATED,
  RECONNECT_FIRST_MS,
  RECONNECT_MAX_MS,
} from "./room-socket"

// Frames that change the game or the room, so a second tap must wait for the answer.
export const LOCKING_FRAMES: ReadonlySet<ClientFrame["type"]> = new Set([
  "move",
  "start",
  "set-rules",
  "rematch",
  "end-game",
])

// Closes that no reconnect can fix.
export const FINAL_CLOSES = new Map<number, ConnectionStatus>([
  [CLOSE_UNAUTHENTICATED, "unknown-token"],
  [CLOSE_ROOM_NOT_FOUND, "room-not-found"],
])

// D48: doubling backoff from the first delay, capped.
export function reconnectDelay(attempt: number): number {
  return Math.min(RECONNECT_FIRST_MS * 2 ** attempt, RECONNECT_MAX_MS)
}
