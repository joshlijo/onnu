import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import type { PingPayload } from "@onnu/protocol"
import { sha256Hex } from "../src/crypto"
import { pushConfigFrom } from "../src/directory-push"
import { PUSH_TTL_S } from "../src/push/send-push"
import { fakePushService, testSubscription, testVapidKeys, theDirectory } from "./push"

const FCM = "https://fcm.googleapis.com/fcm/send/"
const TURN: PingPayload = { kind: "turn", roomId: "room-1", actorName: "Player B", expiresAt: null }
const REMINDER: PingPayload = {
  kind: "reminder",
  roomId: "room-1",
  actorName: null,
  expiresAt: null,
}
// salt, record size, key id length, a 65-byte key, then at least the 16-byte tag.
const MIN_BODY_BYTES = 16 + 4 + 1 + 65 + 16

// A player with `devices` devices, each subscribed at its own endpoint.
async function subscribedPlayer(devices: number) {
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

async function subscriptionCount(): Promise<number> {
  return runInDurableObject(
    theDirectory(),
    (_instance, state) =>
      state.storage.sql.exec("SELECT * FROM push_subscriptions").toArray().length
  )
}

describe("D69 D70 sending pings", () => {
  it("ping posts one encrypted request per device of the player", async () => {
    const sent = await fakePushService(() => 201)
    const { playerId, endpoints } = await subscribedPlayer(2)
    await theDirectory().ping(playerId, TURN)
    expect(sent.map((push) => push.url).sort()).toEqual([...endpoints].sort())
    for (const push of sent) {
      expect(push.headers.get("content-encoding")).toBe("aes128gcm")
      expect(push.body.length).toBeGreaterThan(MIN_BODY_BYTES)
      expect(new TextDecoder().decode(push.body)).not.toContain("Player B")
    }
  })

  it("a turn ping is urgent and every ping lives 12 hours", async () => {
    const sent = await fakePushService(() => 201)
    const { playerId } = await subscribedPlayer(1)
    await theDirectory().ping(playerId, TURN)
    await theDirectory().ping(playerId, REMINDER)
    expect(sent.map((push) => push.headers.get("urgency"))).toEqual(["high", "normal"])
    expect(sent.map((push) => push.headers.get("ttl"))).toEqual([
      String(PUSH_TTL_S),
      String(PUSH_TTL_S),
    ])
    expect(PUSH_TTL_S).toBe(12 * 3600)
  })

  it("the request carries a vapid Authorization for the endpoint's origin", async () => {
    const sent = await fakePushService(() => 201)
    const { playerId } = await subscribedPlayer(1)
    await theDirectory().ping(playerId, TURN)
    const header = sent[0]?.headers.get("authorization") ?? ""
    expect(header).toMatch(/^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]+$/)
    const claims: unknown = JSON.parse(
      atob((header.split(".")[1] ?? "").replace(/-/g, "+").replace(/_/g, "/"))
    )
    expect(claims).toMatchObject({ aud: "https://fcm.googleapis.com" })
  })

  it("a 410 deletes the subscription", async () => {
    await fakePushService(() => 410)
    const { playerId } = await subscribedPlayer(1)
    const before = await subscriptionCount()
    await theDirectory().ping(playerId, TURN)
    expect(await subscriptionCount()).toBe(before - 1)
  })

  it("a 410 for an old endpoint keeps the device's newer subscription", async () => {
    await fakePushService(() => 410)
    const directory = theDirectory()
    const { playerId, token } = await directory.createPlayer("Player A", "cat")
    const tokenHash = await sha256Hex(token)
    await directory.savePush(tokenHash, await testSubscription(`${FCM}old`))
    const renewed = await testSubscription(`${FCM}new`)
    // The device turns pings off and on while the old endpoint's push is in flight.
    await runInDurableObject(directory, (instance) => {
      instance.pushFetch = () => {
        instance.savePush(tokenHash, renewed)
        return Promise.resolve(new Response(null, { status: 410 }))
      }
    })
    await directory.ping(playerId, TURN)
    const endpoints = await runInDurableObject(directory, (_instance, state) =>
      state.storage.sql
        .exec("SELECT endpoint FROM push_subscriptions WHERE token_hash = ?", tokenHash)
        .toArray()
    )
    expect(endpoints).toEqual([{ endpoint: `${FCM}new` }])
  })

  it("a redirect is never followed, and the subscription stays", async () => {
    const sent = await fakePushService(() => 302)
    const { playerId } = await subscribedPlayer(1)
    const before = await subscriptionCount()
    await theDirectory().ping(playerId, TURN)
    expect(sent.map((push) => push.redirect)).toEqual(["manual"])
    expect(await subscriptionCount()).toBe(before)
  })

  it("a 404 deletes the subscription", async () => {
    await fakePushService(() => 404)
    const { playerId } = await subscribedPlayer(1)
    const before = await subscriptionCount()
    await theDirectory().ping(playerId, TURN)
    expect(await subscriptionCount()).toBe(before - 1)
  })

  it("a 500 or a throwing fetch leaves it and does not throw", async () => {
    const { playerId, endpoints } = await subscribedPlayer(2)
    const sent = await fakePushService((url) => (url === endpoints[0] ? 500 : "throw"))
    const before = await subscriptionCount()
    await expect(theDirectory().ping(playerId, TURN)).resolves.toBeUndefined()
    expect(sent).toHaveLength(2)
    expect(await subscriptionCount()).toBe(before)
  })

  it("a player with no subscriptions sends nothing", async () => {
    const sent = await fakePushService(() => 201)
    const { playerId } = await theDirectory().createPlayer("Player C", "fox")
    await theDirectory().ping(playerId, TURN)
    expect(sent).toHaveLength(0)
  })

  it("with pings not set up, ping sends nothing", async () => {
    const sent = await fakePushService(() => 201)
    const { playerId } = await subscribedPlayer(1)
    await runInDurableObject(theDirectory(), (directory) => {
      directory.push = () => null
    })
    await theDirectory().ping(playerId, TURN)
    expect(sent).toHaveLength(0)
  })
})

describe("D69 push config", () => {
  it("pings are off without both keys and an https origin", async () => {
    const keys = await testVapidKeys()
    const vars = {
      VAPID_PRIVATE_KEY: JSON.stringify(keys.privateJwk),
      VAPID_PUBLIC_KEY: keys.publicKey,
    }
    expect(pushConfigFrom({ ...vars, PUBLIC_ORIGIN: "" })).toBeNull()
    expect(pushConfigFrom({ ...vars, PUBLIC_ORIGIN: "http://onnu.test" })).toBeNull()
    expect(
      pushConfigFrom({ VAPID_PUBLIC_KEY: keys.publicKey, PUBLIC_ORIGIN: "https://onnu.test" })
    ).toBeNull()
    expect(pushConfigFrom({ ...vars, PUBLIC_ORIGIN: "https://onnu.test" })?.subject).toBe(
      "https://onnu.test"
    )
  })
})
