import { env } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import type { PushSubscriptionBody } from "@onnu/protocol"
import { DIRECTORY_NAME } from "../src/constants"
import { base64urlEncode } from "../src/crypto"
import type { VapidKeys } from "../src/push/vapid"

export const TEST_ORIGIN = "https://onnu.test"
const AUTH_BYTES = 16

export type SentPush = { url: string; headers: Headers; body: Uint8Array; redirect: string }

export function theDirectory() {
  return env.DIRECTORY.get(env.DIRECTORY.idFromName(DIRECTORY_NAME))
}

export async function testVapidKeys(): Promise<VapidKeys> {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
  ])
  if (!("privateKey" in pair)) throw new Error("expected a key pair")
  const privateJwk = await crypto.subtle.exportKey("jwk", pair.privateKey)
  const raw = await crypto.subtle.exportKey("raw", pair.publicKey)
  if (privateJwk instanceof ArrayBuffer || !(raw instanceof ArrayBuffer)) {
    throw new Error("unexpected key export")
  }
  return { privateJwk, publicKey: base64urlEncode(new Uint8Array(raw)) }
}

// A browser's subscription: a real P-256 public key and a 16-byte auth secret.
export async function testSubscription(endpoint: string): Promise<PushSubscriptionBody> {
  const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ])
  if (!("publicKey" in pair)) throw new Error("expected a key pair")
  const raw = await crypto.subtle.exportKey("raw", pair.publicKey)
  if (!(raw instanceof ArrayBuffer)) throw new Error("expected raw bytes")
  const auth = crypto.getRandomValues(new Uint8Array(AUTH_BYTES))
  return {
    endpoint,
    keys: { p256dh: base64urlEncode(new Uint8Array(raw)), auth: base64urlEncode(auth) },
  }
}

// Swaps the Directory's push config and fetch for test ones; answers come from `status`.
export async function fakePushService(
  status: (url: string) => number | "throw"
): Promise<SentPush[]> {
  const sent: SentPush[] = []
  const keys = await testVapidKeys()
  await runInDurableObject(theDirectory(), (directory) => {
    directory.push = () => ({ keys, subject: TEST_ORIGIN })
    directory.pushFetch = async (input, init) => {
      const request = new Request(input, init)
      sent.push({
        url: request.url,
        headers: request.headers,
        redirect: request.redirect,
        body: new Uint8Array(await request.arrayBuffer()),
      })
      const answer = status(request.url)
      if (answer === "throw") throw new Error("push service unreachable")
      return new Response(null, { status: answer })
    }
  })
  return sent
}
