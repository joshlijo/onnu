import type { Rng } from "@onnu/rules"

const UINT32_RANGE = 2 ** 32

// D29: the only randomness the server uses. One 32-bit draw per call, scaled to [0, 1).
export const cryptoRng: Rng = () => {
  const [value = 0] = crypto.getRandomValues(new Uint32Array(1))
  return value / UINT32_RANGE
}

const BASE64URL_PATTERN = /^[A-Za-z0-9_-]*$/
// A base64 length that leaves one character over cannot come from whole bytes.
const BASE64_IMPOSSIBLE_REMAINDER = 1

export function base64urlEncode(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

// Unpadded base64url only, as push keys and JWTs use it. Null for anything else.
export function base64urlDecode(text: string): Uint8Array | null {
  if (!BASE64URL_PATTERN.test(text) || text.length % 4 === BASE64_IMPOSSIBLE_REMAINDER) return null
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"))
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

export function randomId(bytes: number): string {
  return base64urlEncode(crypto.getRandomValues(new Uint8Array(bytes)))
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")
}
