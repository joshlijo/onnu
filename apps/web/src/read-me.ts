import type { Me, Pair } from "@onnu/protocol"
import { shaped } from "./shaped"

const PAIR_KEYS = ["partnerId", "partnerName", "youCall", "theyCall", "hasNote"]

function readPair(value: unknown): Pair | null {
  const body = shaped(value, PAIR_KEYS)
  if (body === null) return null
  const { partnerId, partnerName, youCall, theyCall, hasNote } = body
  const named = typeof partnerId === "string" && typeof partnerName === "string"
  const called = typeof youCall === "string" && typeof theyCall === "string"
  return named && called && typeof hasNote === "boolean"
    ? { partnerId, partnerName, youCall, theyCall, hasNote }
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
