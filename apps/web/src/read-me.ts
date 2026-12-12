import type { Me, Pair } from "@onnu/protocol"
import { shaped } from "./shaped"

function readPair(value: unknown): Pair | null {
  const body = shaped(value, ["partnerId", "hasNote"])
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
