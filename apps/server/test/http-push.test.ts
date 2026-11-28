import { env, exports } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { sha256Hex } from "../src/crypto"
import { pushConfigFrom } from "../src/directory-push"
import { fakePushService, testSubscription, TEST_ORIGIN, theDirectory } from "./push"
import { createPlayer, field } from "./socket"

const ENDPOINT = "https://fcm.googleapis.com/fcm/send/device-1"

function call(method: string, path: string, token?: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = { "content-type": "application/json" }
  if (token !== undefined) headers.authorization = `Bearer ${token}`
  const init: RequestInit = { method, headers }
  if (body !== undefined) init.body = JSON.stringify(body)
  return exports.default.fetch(`${TEST_ORIGIN}${path}`, init)
}

async function endpointsFor(token: string): Promise<string[]> {
  const tokenHash = await sha256Hex(token)
  return runInDurableObject(theDirectory(), (_instance, state) =>
    state.storage.sql
      .exec<{ endpoint: string }>(
        "SELECT endpoint FROM push_subscriptions WHERE token_hash = ?",
        tokenHash
      )
      .toArray()
      .map((row) => row.endpoint)
  )
}

describe("D70 D72 push routes", () => {
  it("GET /api/push-key returns the public key", async () => {
    await fakePushService(() => 201)
    const key = await runInDurableObject(
      theDirectory(),
      (directory) => directory.push()?.keys.publicKey
    )
    const response = await call("GET", "/api/push-key")
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ publicKey: key })
  })

  it("GET /api/push-key is not_found while pings are not set up", async () => {
    // An empty origin turns pings off whatever keys are set, so this holds both before the
    // deploy vars are filled in and on a laptop whose local vars file has a dev pair.
    await runInDurableObject(theDirectory(), (directory) => {
      directory.push = () => pushConfigFrom({ ...env, PUBLIC_ORIGIN: "" })
    })
    const response = await call("GET", "/api/push-key")
    expect(response.status).toBe(404)
    expect(field(await response.json(), "code")).toBe("not_found")
  })

  it("PUT /api/push saves this device's subscription, and a second PUT replaces it", async () => {
    const { token } = await createPlayer("Player A")
    expect((await call("PUT", "/api/push", token, await testSubscription(ENDPOINT))).status).toBe(
      204
    )
    const second = `${ENDPOINT}-renewed`
    expect((await call("PUT", "/api/push", token, await testSubscription(second))).status).toBe(204)
    expect(await endpointsFor(token)).toEqual([second])
  })

  it("a real-length Apple endpoint fits the body cap", async () => {
    const { token } = await createPlayer("Player A")
    const apple = `https://web.push.apple.com/${"Q".repeat(600 - "https://web.push.apple.com/".length)}`
    expect(apple).toHaveLength(600)
    expect((await call("PUT", "/api/push", token, await testSubscription(apple))).status).toBe(204)
  })

  it.each([
    ["http://fcm.googleapis.com/x"],
    ["https://example.com/x"],
    ["https://push.apple.com.evil.test/x"],
    ["https://evilpush.apple.com/x"],
    ["not a url"],
  ])("an endpoint off the allowlist is refused: %s", async (endpoint) => {
    const { token } = await createPlayer("Player A")
    const response = await call("PUT", "/api/push", token, await testSubscription(endpoint))
    expect(response.status).toBe(400)
    expect(field(await response.json(), "code")).toBe("bad_message")
  })

  it("a body with bad keys or an extra field is refused", async () => {
    const { token } = await createPlayer("Player A")
    const good = await testSubscription(ENDPOINT)
    for (const body of [
      { ...good, expirationTime: null },
      { ...good, keys: { ...good.keys, auth: "short" } },
      { ...good, keys: { p256dh: good.keys.auth, auth: good.keys.auth } },
      { endpoint: ENDPOINT },
    ]) {
      expect((await call("PUT", "/api/push", token, body)).status).toBe(400)
    }
  })

  it("DELETE /api/push removes only this device's subscription", async () => {
    const a = await createPlayer("Player A")
    const b = await createPlayer("Player B")
    await call("PUT", "/api/push", a.token, await testSubscription(`${ENDPOINT}-a`))
    await call("PUT", "/api/push", b.token, await testSubscription(`${ENDPOINT}-b`))
    expect((await call("DELETE", "/api/push", a.token)).status).toBe(204)
    expect(await endpointsFor(a.token)).toEqual([])
    expect(await endpointsFor(b.token)).toEqual([`${ENDPOINT}-b`])
  })

  it("without a token both answer 401", async () => {
    const put = await call("PUT", "/api/push", undefined, await testSubscription(ENDPOINT))
    const del = await call("DELETE", "/api/push", "not-a-token")
    expect([put.status, del.status]).toEqual([401, 401])
    expect(field(await put.json(), "code")).toBe("unknown_token")
  })
})
