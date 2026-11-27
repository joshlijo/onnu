import type { RoomRules } from "./cards"
import { hasExactKeys, isRecord } from "./json-shape"

const RULE_KEYS: readonly string[] = ["stacking", "catchPenalty", "signatureCards"]

// D11: the host's toggles from untrusted JSON (a client frame or a stored row), or null.
export function parseRoomRules(input: unknown): RoomRules | null {
  if (!isRecord(input) || !hasExactKeys(input, RULE_KEYS)) return null
  const { stacking, catchPenalty, signatureCards } = input
  if (typeof stacking !== "boolean" || typeof signatureCards !== "boolean") return null
  if (catchPenalty !== 2 && catchPenalty !== 4) return null
  return { stacking, catchPenalty, signatureCards }
}
