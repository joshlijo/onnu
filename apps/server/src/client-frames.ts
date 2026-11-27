import {
  hasExactKeys,
  isRecord,
  parseMove,
  parseRoomRules,
  type Move,
  type PlayerId,
  type RoomRules,
} from "@onnu/rules"
import { MAX_FRAME_BYTES } from "./constants"

// Plain Omit over a union keeps only the keys every member shares; this keeps each member.
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

// D41: a move as a client sends it. The server adds playerId from the socket.
export type MoveIntent = DistributiveOmit<Move, "playerId">

export type ClientFrame =
  | { type: "hello"; token: string }
  | { type: "move"; move: MoveIntent }
  | { type: "set-rules"; rules: RoomRules }
  | { type: "start" }
  | { type: "rematch" }

// Stands in for the socket's id while a move's shape is checked; never stored.
const CHECK_ONLY_PLAYER = ""

function toIntent(move: Move): MoveIntent {
  if (move.type !== "play") return { type: move.type }
  const { cardId, colour } = move
  return colour === undefined ? { type: "play", cardId } : { type: "play", cardId, colour }
}

function parseIntent(input: unknown): MoveIntent | null {
  if (!isRecord(input) || "playerId" in input) return null
  const move = parseMove({ ...input, playerId: CHECK_ONLY_PLAYER })
  return move === null ? null : toIntent(move)
}

function parseFrameValue(input: Record<string, unknown>): ClientFrame | null {
  switch (input.type) {
    case "hello": {
      const { token } = input
      const valid = hasExactKeys(input, ["type", "token"]) && typeof token === "string"
      return valid && token.length > 0 ? { type: "hello", token } : null
    }
    case "move": {
      const move = hasExactKeys(input, ["type", "move"]) ? parseIntent(input.move) : null
      return move === null ? null : { type: "move", move }
    }
    case "set-rules": {
      const rules = hasExactKeys(input, ["type", "rules"]) ? parseRoomRules(input.rules) : null
      return rules === null ? null : { type: "set-rules", rules }
    }
    case "start":
    case "rematch":
      return hasExactKeys(input, ["type"]) ? { type: input.type } : null
    default:
      return null
  }
}

// D41: JSON text frames only, checked before anything else. Null for anything else.
export function parseClientFrame(raw: string | ArrayBuffer): ClientFrame | null {
  if (typeof raw !== "string") return null
  if (new TextEncoder().encode(raw).length > MAX_FRAME_BYTES) return null
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return null
  }
  return isRecord(value) ? parseFrameValue(value) : null
}

// The socket's own id goes in here, so nobody can move for someone else.
export function toMove(intent: MoveIntent, playerId: PlayerId): Move | null {
  return parseMove({ ...intent, playerId })
}
