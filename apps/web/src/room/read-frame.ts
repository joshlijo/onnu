import { hasExactKeys, isRecord } from "@onnu/rules"
import type { ServerFrame } from "@onnu/protocol"
import { isErrorCode } from "./error-text"

const ROOM_KEYS = ["type", "hostId", "seats", "waiting", "rules", "phase", "wins"]
const STATE_KEYS = ["type", "seq", "game", "event", "role", "view"]
const ERROR_KEYS = ["type", "code"]
const CLASH_KEYS = ["type", "code", "roomId"]

// Only the top level is checked: the same-origin server is the authority for nested shapes
// (D29), and its own validators already ran on them.
function isServerFrame(value: Record<string, unknown>): value is ServerFrame {
  switch (value.type) {
    case "room":
      return hasExactKeys(value, ROOM_KEYS)
    case "state":
      return (
        hasExactKeys(value, STATE_KEYS) &&
        typeof value.seq === "number" &&
        typeof value.game === "number"
      )
    case "error":
      if (!isErrorCode(value.code)) return false
      return hasExactKeys(value, ERROR_KEYS) || hasExactKeys(value, CLASH_KEYS)
    default:
      return false
  }
}

// D41: JSON text frames only. Null for anything else.
export function readServerFrame(raw: unknown): ServerFrame | null {
  if (typeof raw !== "string") return null
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return null
  }
  return isRecord(value) && isServerFrame(value) ? value : null
}
