import { env } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import type { PushSubscriptionBody } from "@onnu/protocol"
import { DIRECTORY_NAME } from "../src/constants"
import { base64urlEncode, sha256Hex } from "../src/crypto"
import type { VapidKeys } from "../src/push/vapid"

export const TEST_ORIGIN = "https://onnu.test"
export const FCM = "https://fcm.googleapis.com/fcm/send/"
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

// A player with `devices` devices, each subscribed at its own endpoint.
export async function subscribedPlayer(devices: number) {
  const directory = theDirectory()
  const { playerId, token } = await directory.createPlayer("Player A", "cat")
  const tokens = [
    token,
    ...Array.from({ length: devices - 1 }, (_, i) => `extra-${playerId}-${String(i)}`),
  ]
  const endpoints: string[] = []
  for (const [index, deviceToken] of tokens.entries()) {
    const tokenHash = await sha256Hex(deviceToken)
    if (index > 0) {
      await runInDurableObject(directory, (_instance, state) => {
        state.storage.sql.exec(
          "INSERT INTO devices (token_hash, player_id, created_at) VALUES (?, ?, 1)",
          tokenHash,
          playerId
        )
      })
    }
    const endpoint = `${FCM}${playerId}-${String(index)}`
    endpoints.push(endpoint)
    await directory.savePush(tokenHash, await testSubscription(endpoint))
  }
  return { playerId, endpoints }
}

// D83: swaps the Directory's log writer so a test reads each push line as JSON.
export async function recordPushLogs(): Promise<unknown[]> {
  const lines: unknown[] = []
  await runInDurableObject(theDirectory(), (directory) => {
    directory.log = (line) => {
      lines.push(JSON.parse(line))
    }
  })
  return lines
}
