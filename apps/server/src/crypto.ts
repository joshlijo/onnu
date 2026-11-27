import type { Rng } from "@onnu/rules"

const UINT32_RANGE = 2 ** 32

// D29: the only randomness the server uses. One 32-bit draw per call, scaled to [0, 1).
export const cryptoRng: Rng = () => {
  const [value = 0] = crypto.getRandomValues(new Uint32Array(1))
  return value / UINT32_RANGE
}

function base64url(bytes: Uint8Array): string {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function randomId(bytes: number): string {
  return base64url(crypto.getRandomValues(new Uint8Array(bytes)))
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("")
}
