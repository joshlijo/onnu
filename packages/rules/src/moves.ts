import { isColour, type CardId, type Colour } from "./cards"
import type { PlayerId } from "./state"

// For "catch", playerId is the catcher.
export type Move =
  | { type: "play"; playerId: PlayerId; cardId: CardId; colour?: Colour }
  | { type: "draw"; playerId: PlayerId }
  | { type: "pass"; playerId: PlayerId }
  | { type: "take-stack"; playerId: PlayerId }
  | { type: "call-onnu"; playerId: PlayerId }
  | { type: "catch"; playerId: PlayerId }

const PLAY_KEYS: readonly string[] = ["type", "playerId", "cardId", "colour"]
const OTHER_KEYS: readonly string[] = ["type", "playerId"]
const OTHER_TYPES: readonly unknown[] = ["draw", "pass", "take-stack", "call-onnu", "catch"]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function hasOnlyKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every((key) => allowed.includes(key))
}

// Structure only (D29: moves arrive as untrusted JSON). A colour's value is a rule
// question, answered by applyMove with colour_required or colour_not_allowed.
export function hasMoveShape(input: unknown): boolean {
  if (!isRecord(input) || typeof input.playerId !== "string") return false
  if (input.type === "play")
    return typeof input.cardId === "string" && hasOnlyKeys(input, PLAY_KEYS)
  return OTHER_TYPES.includes(input.type) && hasOnlyKeys(input, OTHER_KEYS)
}

// For the server: a typed Move from untrusted JSON, or null. Stricter than hasMoveShape,
// because a Move can only hold a known colour.
export function parseMove(input: unknown): Move | null {
  if (!hasMoveShape(input) || !isRecord(input)) return null
  const { type, playerId, cardId, colour } = input
  if (typeof playerId !== "string") return null
  if (type === "play") {
    if (typeof cardId !== "string") return null
    if (colour === undefined) return { type, playerId, cardId }
    return isColour(colour) ? { type, playerId, cardId, colour } : null
  }
  if (
    type === "draw" ||
    type === "pass" ||
    type === "take-stack" ||
    type === "call-onnu" ||
    type === "catch"
  ) {
    return { type, playerId }
  }
  return null
}
