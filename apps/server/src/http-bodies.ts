import { hasExactKeys, isRecord } from "@onnu/rules"
import { AVATAR_PATTERN, NAME_MAX } from "./constants"
import type { ServerErrorCode } from "@onnu/protocol"

const PLAYER_KEYS: readonly string[] = ["name", "avatar"]
const BEARER_PREFIX = "Bearer "

// D43: exact keys; the name is trimmed to 1-NAME_MAX characters.
export function parsePlayerBody(
  input: unknown
): { name: string; avatar: string } | ServerErrorCode {
  if (!isRecord(input) || !hasExactKeys(input, PLAYER_KEYS)) return "bad_message"
  const { name, avatar } = input
  if (typeof name !== "string" || typeof avatar !== "string") return "bad_message"
  const trimmed = name.trim()
  // Counted as visible characters, so a flag or an emoji is one character, not two.
  const length = [...new Intl.Segmenter().segment(trimmed)].length
  if (length === 0 || length > NAME_MAX) return "invalid_name"
  if (!AVATAR_PATTERN.test(avatar)) return "invalid_avatar"
  return { name: trimmed, avatar }
}

// D35: the token travels only in this header, never in a URL.
export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization")
  if (header === null || !header.startsWith(BEARER_PREFIX)) return null
  const token = header.slice(BEARER_PREFIX.length)
  return token.length > 0 ? token : null
}
