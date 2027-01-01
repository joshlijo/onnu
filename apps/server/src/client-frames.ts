import {
  hasExactKeys,
  isRecord,
  parseMove,
  parseRoomRules,
  type Move,
  type PlayerId,
} from "@onnu/rules"
import type { ClientFrame, MoveIntent } from "@onnu/protocol"
import { MAX_FRAME_BYTES } from "./constants"

// Stands in for the socket's id while a move's shape is checked; never stored.
const CHECK_ONLY_PLAYER = ""

function toIntent(move: Move): MoveIntent {
  if (move.type !== "play") return { type: move.type }
  const intent: Extract<MoveIntent, { type: "play" }> = { type: "play", cardId: move.cardId }
  if (move.colour !== undefined) intent.colour = move.colour
  if (move.call === true) intent.call = true
  if (move.throwId !== undefined) intent.throwId = move.throwId
  if (move.swapWith !== undefined) intent.swapWith = move.swapWith
  return intent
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
    case "presence": {
      const { visible } = input
      const valid = hasExactKeys(input, ["type", "visible"]) && typeof visible === "boolean"
      return valid ? { type: "presence", visible } : null
    }
    case "start":
    case "rematch":
    case "end-game":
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
