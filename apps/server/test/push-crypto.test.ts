import { describe, expect, it } from "vitest"
import { base64urlDecode, base64urlEncode } from "../src/crypto"
import { encryptPayload } from "../src/push/encrypt"
import { VAPID_TTL_S, vapidAuthorization, vapidKeysFrom, type VapidKeys } from "../src/push/vapid"
import { RFC8291 } from "./fixtures/rfc8291"
import { field } from "./socket"

const ORIGIN = "https://onnu.test"
const ENDPOINT = "https://fcm.googleapis.com/fcm/send/abc"
const NOW = 1_800_000_000_000
const POINT_BYTES = 65
const COORD_BYTES = 32

function bytes(text: string): Uint8Array {
  const decoded = base64urlDecode(text)
  if (decoded === null) throw new Error(`not base64url: ${text}`)
  return decoded
}

function json(part: string | undefined): unknown {
  return JSON.parse(new TextDecoder().decode(bytes(part ?? "")))
}

// The RFC's sender key pair, as WebCrypto keys: d from as_private, x and y from as_public.
async function rfcSenderKeys(): Promise<CryptoKeyPair> {
  const point = bytes(RFC8291.asPublic)
  const x = base64urlEncode(point.slice(1, 1 + COORD_BYTES))
  const y = base64urlEncode(point.slice(1 + COORD_BYTES))
  const curve = { name: "ECDH", namedCurve: "P-256" }
  const privateKey = await crypto.subtle.importKey(
    "jwk",
    { kty: "EC", crv: "P-256", d: RFC8291.asPrivate, x, y },
    curve,
    false,
    ["deriveBits"]
  )
  const publicKey = await crypto.subtle.importKey("raw", point, curve, true, [])
  return { privateKey, publicKey }
}

async function testVapidKeys(): Promise<{ keys: VapidKeys; verifyKey: CryptoKey }> {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ])
  if (!("privateKey" in pair)) throw new Error("expected a key pair")
  const privateJwk = await crypto.subtle.exportKey("jwk", pair.privateKey)
  if (privateJwk instanceof ArrayBuffer) throw new Error("expected a JWK")
  const raw = await crypto.subtle.exportKey("raw", pair.publicKey)
  if (!(raw instanceof ArrayBuffer)) throw new Error("expected raw bytes")
  return {
    keys: { privateJwk, publicKey: base64urlEncode(new Uint8Array(raw)) },
    verifyKey: pair.publicKey,
  }
}

describe("D69 push crypto", () => {
  const subscriber = { p256dh: bytes(RFC8291.uaPublic), auth: bytes(RFC8291.authSecret) }

  it("encrypts the RFC 8291 example to its exact bytes", async () => {
    const sender = { salt: bytes(RFC8291.salt), keyPair: await rfcSenderKeys() }
    const body = await encryptPayload(bytes(RFC8291.plaintext), subscriber, sender)
    expect(base64urlEncode(body)).toBe(RFC8291.message)
  })

  it("a fresh push uses a new salt each time", async () => {
    const plaintext = bytes(RFC8291.plaintext)
    const first = await encryptPayload(plaintext, subscriber)
    const second = await encryptPayload(plaintext, subscriber)
    expect(first.slice(0, 16)).not.toEqual(second.slice(0, 16))
    expect(first.length).toBe(bytes(RFC8291.message).length)
  })

  it("base64url decodes what it encodes, and rejects a bad character", () => {
    const sample = new Uint8Array([0, 1, 250, 251, 252, 253, 254, 255])
    expect(base64urlDecode(base64urlEncode(sample))).toEqual(sample)
    expect(base64urlDecode("ab+c")).toBeNull()
    expect(base64urlDecode("ab/c")).toBeNull()
    expect(base64urlDecode("abc=")).toBeNull()
    expect(base64urlDecode("a")).toBeNull()
  })

  it("the VAPID token verifies with the public key and carries aud, exp and sub", async () => {
    const { keys, verifyKey } = await testVapidKeys()
    const header = await vapidAuthorization(ENDPOINT, keys, ORIGIN, NOW)
    const match = /^vapid t=([^,]+), k=(.+)$/.exec(header)
    expect(match?.[2]).toBe(keys.publicKey)
    const [head, claims, signature] = (match?.[1] ?? "").split(".")
    expect(json(head)).toEqual({ typ: "JWT", alg: "ES256" })
    expect(json(claims)).toEqual({
      aud: "https://fcm.googleapis.com",
      exp: NOW / 1000 + VAPID_TTL_S,
      sub: ORIGIN,
    })
    const valid = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      verifyKey,
      bytes(signature ?? ""),
      new TextEncoder().encode(`${head ?? ""}.${claims ?? ""}`)
    )
    expect(valid).toBe(true)
  })

  it("the VAPID sub is the https origin, never mailto", async () => {
    const { keys } = await testVapidKeys()
    const header = await vapidAuthorization(ENDPOINT, keys, ORIGIN, NOW)
    const token = /t=([^,]+)/.exec(header)?.[1] ?? ""
    expect(field(json(token.split(".")[1]), "sub")).toBe(ORIGIN)
    expect(header).not.toContain("mailto")
  })

  it("a public key from another pair gives null, so a paste error shows at once", async () => {
    const first = await testVapidKeys()
    const second = await testVapidKeys()
    const vars = {
      VAPID_PRIVATE_KEY: JSON.stringify(first.keys.privateJwk),
      VAPID_PUBLIC_KEY: second.keys.publicKey,
    }
    expect(vapidKeysFrom(vars)).toBeNull()
  })

  it("missing keys give null", async () => {
    const { keys } = await testVapidKeys()
    const privateText = JSON.stringify(keys.privateJwk)
    const { kty, crv, d, x, y } = keys.privateJwk
    expect(vapidKeysFrom({})).toBeNull()
    expect(vapidKeysFrom({ VAPID_PUBLIC_KEY: keys.publicKey })).toBeNull()
    expect(vapidKeysFrom({ VAPID_PRIVATE_KEY: privateText })).toBeNull()
    expect(vapidKeysFrom({ VAPID_PRIVATE_KEY: "{", VAPID_PUBLIC_KEY: keys.publicKey })).toBeNull()
    expect(vapidKeysFrom({ VAPID_PRIVATE_KEY: privateText, VAPID_PUBLIC_KEY: "x" })).toBeNull()
    expect(
      vapidKeysFrom({ VAPID_PRIVATE_KEY: privateText, VAPID_PUBLIC_KEY: keys.publicKey })
    ).toEqual({ privateJwk: { kty, crv, d, x, y }, publicKey: keys.publicKey })
    expect(POINT_BYTES).toBe(bytes(keys.publicKey).length)
  })
})
