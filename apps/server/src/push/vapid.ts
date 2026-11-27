import { isRecord } from "@onnu/rules"
import { base64urlDecode, base64urlEncode } from "../crypto"

// D69, RFC 8292: a token lives at most 24 hours; 12 leaves room for clock skew.
export const VAPID_TTL_S = 12 * 3600
const MS_PER_S = 1000
// An uncompressed P-256 point: 0x04, then x and y.
const P256_POINT_BYTES = 65
const UNCOMPRESSED_POINT = 4

// The private key as a JWK; the public key as base64url of its raw 65-byte point.
export type VapidKeys = { privateJwk: JsonWebKey; publicKey: string }

type VapidVars = { VAPID_PRIVATE_KEY?: unknown; VAPID_PUBLIC_KEY?: unknown }

function parsePrivateJwk(text: string): JsonWebKey | null {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  if (!isRecord(value) || value.kty !== "EC" || value.crv !== "P-256") return null
  const { d, x, y } = value
  if (typeof d !== "string" || typeof x !== "string" || typeof y !== "string") return null
  return { kty: "EC", crv: "P-256", d, x, y }
}

// D79: null when either key is missing or does not parse, so pings are simply off.
export function vapidKeysFrom(vars: VapidVars): VapidKeys | null {
  const { VAPID_PRIVATE_KEY, VAPID_PUBLIC_KEY } = vars
  if (typeof VAPID_PRIVATE_KEY !== "string" || typeof VAPID_PUBLIC_KEY !== "string") return null
  const point = base64urlDecode(VAPID_PUBLIC_KEY)
  if (point?.length !== P256_POINT_BYTES || point[0] !== UNCOMPRESSED_POINT) return null
  const privateJwk = parsePrivateJwk(VAPID_PRIVATE_KEY)
  if (privateJwk === null || !isPublicPointOf(privateJwk, point)) return null
  return { privateJwk, publicKey: VAPID_PUBLIC_KEY }
}

// The public point must be the private key's own x and y, or every push would get a 403.
function isPublicPointOf(privateJwk: JsonWebKey, point: Uint8Array): boolean {
  const x = base64urlDecode(privateJwk.x ?? "")
  const y = base64urlDecode(privateJwk.y ?? "")
  if (x === null || y === null) return false
  const expected = [UNCOMPRESSED_POINT, ...x, ...y]
  return expected.length === point.length && expected.every((byte, index) => point[index] === byte)
}

function encodeJson(value: unknown): string {
  return base64urlEncode(new TextEncoder().encode(JSON.stringify(value)))
}

// RFC 8292: an ES256 JWT for the push service's origin. `subject` is the site's own https
// origin (D69), so no email address goes out with a push.
export async function vapidAuthorization(
  endpoint: string,
  keys: VapidKeys,
  subject: string,
  now: number
): Promise<string> {
  const claims = {
    aud: new URL(endpoint).origin,
    exp: Math.floor(now / MS_PER_S) + VAPID_TTL_S,
    sub: subject,
  }
  const unsigned = `${encodeJson({ typ: "JWT", alg: "ES256" })}.${encodeJson(claims)}`
  const key = await crypto.subtle.importKey(
    "jwk",
    keys.privateJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  )
  // WebCrypto signs as r || s, which is the JWS form ES256 needs.
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    new TextEncoder().encode(unsigned)
  )
  return `vapid t=${unsigned}.${base64urlEncode(new Uint8Array(signature))}, k=${keys.publicKey}`
}
