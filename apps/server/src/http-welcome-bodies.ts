import { hasExactKeys, isRecord } from "@onnu/rules"
import type {
  ServerErrorCode,
  WelcomeAcceptBody,
  WelcomeCheckBody,
  WelcomeKeyBody,
} from "@onnu/protocol"
import { parsePlayerBody } from "./http-bodies"

const KEY_KEYS: readonly string[] = ["key", "code"]
const CHECK_KEYS: readonly string[] = ["token", "claim"]
const ACCEPT_KEYS: readonly string[] = [...CHECK_KEYS, "name", "avatar"]
// 128 bits as base64url, like a room id.
const SECRET_PATTERN = /^[A-Za-z0-9_-]{22}$/

function isSecret(value: unknown): value is string {
  return typeof value === "string" && SECRET_PATTERN.test(value)
}

export function parseWelcomeKeyBody(input: unknown): WelcomeKeyBody | null {
  if (!isRecord(input) || !hasExactKeys(input, KEY_KEYS)) return null
  const { key, code } = input
  return typeof key === "string" && typeof code === "string" ? { key, code } : null
}

export function parseWelcomeCheckBody(input: unknown): WelcomeCheckBody | null {
  if (!isRecord(input) || !hasExactKeys(input, CHECK_KEYS)) return null
  const { token, claim } = input
  return isSecret(token) && isSecret(claim) ? { token, claim } : null
}

function isOldTitle(value: unknown): boolean {
  return value === undefined || typeof value === "string"
}

// D177: the name and avatar by D43's rules. D222: the old page's two titles are ignored.
export function parseWelcomeAcceptBody(input: unknown): WelcomeAcceptBody | ServerErrorCode {
  if (!isRecord(input)) return "bad_message"
  const { senderCalls, guestCalls, ...body } = input
  if (!isOldTitle(senderCalls) || !isOldTitle(guestCalls)) return "bad_message"
  if (!hasExactKeys(body, ACCEPT_KEYS)) return "bad_message"
  const { token, claim, name, avatar } = body
  if (!isSecret(token) || !isSecret(claim)) return "bad_message"
  const player = parsePlayerBody({ name, avatar })
  return typeof player === "string" ? player : { token, claim, ...player }
}
