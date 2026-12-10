import { hasExactKeys, isRecord } from "@onnu/rules"
import { AVATAR_PATTERN, NAME_MAX } from "./constants"
import type { DeviceBody, EditMeBody, PushSubscriptionBody, ServerErrorCode } from "@onnu/protocol"
import { base64urlDecode } from "./crypto"
import { isPushEndpoint } from "./push/endpoint"

const PLAYER_KEYS: readonly string[] = ["name", "avatar"]
const EDIT_KEYS: readonly string[] = [...PLAYER_KEYS, "petName"]
const BEARER_PREFIX = "Bearer "
const PUSH_KEYS: readonly string[] = ["endpoint", "keys"]
const SUBSCRIPTION_KEYS: readonly string[] = ["p256dh", "auth"]
// RFC 8291: an uncompressed P-256 point and a 16-byte auth secret.
const P256DH_BYTES = 65
const AUTH_BYTES = 16

// D43: trimmed to 1-NAME_MAX visible characters, so a flag or an emoji is one, not two.
export function cleanName(value: string): string | null {
  const trimmed = value.trim()
  const length = [...new Intl.Segmenter().segment(trimmed)].length
  return length === 0 || length > NAME_MAX ? null : trimmed
}

// D43: exact keys, a name and an avatar.
export function parsePlayerBody(
  input: unknown
): { name: string; avatar: string } | ServerErrorCode {
  if (!isRecord(input) || !hasExactKeys(input, PLAYER_KEYS)) return "bad_message"
  const { name, avatar } = input
  if (typeof name !== "string" || typeof avatar !== "string") return "bad_message"
  const trimmed = cleanName(name)
  if (trimmed === null) return "invalid_name"
  if (!AVATAR_PATTERN.test(avatar)) return "invalid_avatar"
  return { name: trimmed, avatar }
}

// D174, D175: a player's body plus the pet name, or null to leave it.
export function parseEditBody(input: unknown): EditMeBody | ServerErrorCode {
  if (!isRecord(input) || !hasExactKeys(input, EDIT_KEYS)) return "bad_message"
  const { name, avatar, petName } = input
  if (petName !== null && typeof petName !== "string") return "bad_message"
  const player = parsePlayerBody({ name, avatar })
  if (typeof player === "string") return player
  if (petName === null) return { ...player, petName }
  const cleaned = cleanName(petName)
  return cleaned === null ? "invalid_name" : { ...player, petName: cleaned }
}

// D35: the token travels only in this header, never in a URL.
export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization")
  if (header === null || !header.startsWith(BEARER_PREFIX)) return null
  const token = header.slice(BEARER_PREFIX.length)
  return token.length > 0 ? token : null
}

function decodesTo(text: unknown, length: number): text is string {
  return typeof text === "string" && base64urlDecode(text)?.length === length
}

// D70: exact keys, a known push service, and keys of the right size; else null.
export function parsePushBody(input: unknown): PushSubscriptionBody | null {
  if (!isRecord(input) || !hasExactKeys(input, PUSH_KEYS)) return null
  const { endpoint, keys } = input
  if (typeof endpoint !== "string" || !isPushEndpoint(endpoint)) return null
  if (!isRecord(keys) || !hasExactKeys(keys, SUBSCRIPTION_KEYS)) return null
  const { p256dh, auth } = keys
  if (!decodesTo(p256dh, P256DH_BYTES) || !decodesTo(auth, AUTH_BYTES)) return null
  return { endpoint, keys: { p256dh, auth } }
}

// D76: exactly { code: string }. Whether the code is any good is the Directory's call.
export function parseDeviceBody(input: unknown): DeviceBody | null {
  if (!isRecord(input) || !hasExactKeys(input, ["code"])) return null
  return typeof input.code === "string" ? { code: input.code } : null
}
