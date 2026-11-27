import { describe, expect, it } from "vitest"
import { pingsState, turnOffPings, turnOnPings } from "../src/push/push-client"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { fakePlatform, PUBLIC_KEY, SUBSCRIPTION } from "./fake-push"

const TOKEN = "device-token"
const OTHER_KEY =
  "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4"

function keyResponse(publicKey = PUBLIC_KEY): Response {
  return jsonResponse(200, { publicKey })
}

function noContent(): Response {
  return new Response(null, { status: 204 })
}

describe("D72 pings state", () => {
  it("D72 iOS outside the app means install, even with no PushManager", async () => {
    expect(await pingsState(fakePlatform({ ios: true, hasPushManager: false }))).toBe("install")
    expect(await pingsState(fakePlatform({ ios: true, standalone: true }))).toBe("off")
  })

  it("no PushManager elsewhere means unsupported", async () => {
    expect(await pingsState(fakePlatform({ hasPushManager: false }))).toBe("unsupported")
    const noWorker = fakePlatform({ registration: () => Promise.resolve(undefined) })
    expect(await pingsState(noWorker)).toBe("unsupported")
  })

  it("a refused permission reads as blocked, a subscription as on", async () => {
    expect(await pingsState(fakePlatform({ permission: () => "denied" }))).toBe("blocked")
    const platform = fakePlatform()
    await platform.push.registration.pushManager.subscribe({ userVisibleOnly: true })
    expect(await pingsState(platform)).toBe("on")
  })

  it("an existing subscription is saved again on load, so the server agrees", async () => {
    const platform = fakePlatform()
    await turnOnPings(TOKEN, platform, fakeFetch(keyResponse(), noContent()))
    const fetchFn = fakeFetch(keyResponse(), noContent())
    expect(await pingsState(platform, { token: TOKEN, fetchFn })).toBe("on")
    expect(fetchFn.requests.map((request) => request.method)).toEqual(["GET", "PUT"])
  })

  it("a subscription made with an old server key is dropped and reads as off", async () => {
    const platform = fakePlatform()
    await turnOnPings(TOKEN, platform, fakeFetch(keyResponse(OTHER_KEY), noContent()))
    const fetchFn = fakeFetch(keyResponse(), noContent())
    expect(await pingsState(platform, { token: TOKEN, fetchFn })).toBe("off")
    expect(platform.push.unsubscribed).toBe(1)
  })
})

describe("D72 turning pings on and off", () => {
  it("turning on asks permission, subscribes with the server's key and PUTs it", async () => {
    const platform = fakePlatform()
    const fetchFn = fakeFetch(
      jsonResponse(200, { publicKey: PUBLIC_KEY }),
      new Response(null, { status: 204 })
    )
    expect(await turnOnPings(TOKEN, platform, fetchFn)).toBe("on")
    expect(platform.asked).toBe(1)
    const [options] = platform.push.subscribedWith
    expect(options).toMatchObject({ userVisibleOnly: true })
    const [keyRequest, putRequest] = fetchFn.requests
    expect(keyRequest?.url).toMatch(/\/api\/push-key$/)
    expect(putRequest?.method).toBe("PUT")
    expect(putRequest?.headers.get("authorization")).toBe(`Bearer ${TOKEN}`)
    expect(await putRequest?.json()).toEqual(SUBSCRIPTION)
  })

  it("a refused permission is blocked and sends nothing", async () => {
    const platform = fakePlatform({ requestPermission: () => Promise.resolve("denied") })
    const fetchFn = fakeFetch()
    expect(await turnOnPings(TOKEN, platform, fetchFn)).toBe("blocked")
    expect(fetchFn.requests).toHaveLength(0)
    expect(platform.push.subscribedWith).toHaveLength(0)
  })

  it("a server that refuses the subscription leaves pings off and unsubscribed", async () => {
    const platform = fakePlatform()
    const fetchFn = fakeFetch(
      jsonResponse(200, { publicKey: PUBLIC_KEY }),
      jsonResponse(400, { code: "bad_message" })
    )
    expect(await turnOnPings(TOKEN, platform, fetchFn)).toBe("off")
    expect(platform.push.unsubscribed).toBe(1)
  })

  it("turning off unsubscribes and DELETEs", async () => {
    const platform = fakePlatform()
    await platform.push.registration.pushManager.subscribe({ userVisibleOnly: true })
    const fetchFn = fakeFetch(new Response(null, { status: 204 }))
    expect(await turnOffPings(TOKEN, platform, fetchFn)).toBe("off")
    expect(platform.push.unsubscribed).toBe(1)
    expect(fetchFn.requests[0]?.method).toBe("DELETE")
    expect(fetchFn.requests[0]?.url).toMatch(/\/api\/push$/)
  })
})
