import { hasExactKeys, isForcedReason, isRecord } from "@onnu/rules"
import type { PingKind, PingPayload } from "@onnu/protocol"

const PING_KEYS = ["kind", "roomId", "actorName", "expiresAt", "take"]
const TAKE_KEYS = ["reason", "count"]
const KINDS: readonly unknown[] = ["turn", "reminder", "ending"]

function isKind(value: unknown): value is PingKind {
  return KINDS.includes(value)
}

// Undefined marks a bad value; null means nothing is waiting.
function readTake(input: unknown): PingPayload["take"] | undefined {
  if (input === null) return null
  if (!isRecord(input) || !hasExactKeys(input, TAKE_KEYS)) return undefined
  const { reason, count } = input
  return isForcedReason(reason) && typeof count === "number" ? { reason, count } : undefined
}

// D71: exact keys and types, so the worker only ever shows what the server sends.
export function readPing(data: unknown): PingPayload | null {
  if (!isRecord(data) || !hasExactKeys(data, PING_KEYS)) return null
  const { kind, roomId, actorName, expiresAt } = data
  if (!isKind(kind) || typeof roomId !== "string" || roomId.length === 0) return null
  if (actorName !== null && typeof actorName !== "string") return null
  if (expiresAt !== null && typeof expiresAt !== "number") return null
  const take = readTake(data.take)
  return take === undefined ? null : { kind, roomId, actorName, expiresAt, take }
}
