import { hasExactKeys, isRecord } from "@onnu/rules"
import type { PingKind, PingPayload } from "@onnu/protocol"

const PING_KEYS = ["kind", "roomId", "actorName", "expiresAt"]
const KINDS: readonly unknown[] = ["turn", "reminder", "ending"]

function isKind(value: unknown): value is PingKind {
  return KINDS.includes(value)
}

// D71: exact keys and types, so the worker only ever shows what the server sends.
export function readPing(data: unknown): PingPayload | null {
  if (!isRecord(data) || !hasExactKeys(data, PING_KEYS)) return null
  const { kind, roomId, actorName, expiresAt } = data
  if (!isKind(kind) || typeof roomId !== "string" || roomId.length === 0) return null
  if (actorName !== null && typeof actorName !== "string") return null
  if (expiresAt !== null && typeof expiresAt !== "number") return null
  return { kind, roomId, actorName, expiresAt }
}
