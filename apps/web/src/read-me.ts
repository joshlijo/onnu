import type { Me, Pair } from "@onnu/protocol"
import { isRecord } from "@onnu/rules"
import { shaped } from "./shaped"

const OLD_KEYS = new Set(["partnerName", "youCall", "theyCall"])

// D222: for one release the server also sends three name fields for an older app. They are
// not read, and may be absent, so this build keeps working once the server drops them.
function readPair(value: unknown): Pair | null {
  if (!isRecord(value)) return null
  const rest = Object.fromEntries(Object.entries(value).filter(([key]) => !OLD_KEYS.has(key)))
  const body = shaped(rest, ["partnerId", "hasNote"])
  if (body === null) return null
  const { partnerId, hasNote } = body
  return typeof partnerId === "string" && typeof hasNote === "boolean"
    ? { partnerId, hasNote }
    : null
}

// GET and PUT /api/me.
export function readMeBody(value: unknown): Me | null {
  const body = shaped(value, ["id", "name", "avatar", "pair"])
  if (body === null) return null
  const { id, name, avatar } = body
  const pair = body.pair === null ? null : readPair(body.pair)
  if (body.pair !== null && pair === null) return null
  const valid = typeof id === "string" && typeof name === "string" && typeof avatar === "string"
  return valid ? { id, name, avatar, pair } : null
}
