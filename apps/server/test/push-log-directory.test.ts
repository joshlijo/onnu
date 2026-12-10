import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import type { PingPayload } from "@onnu/protocol"
import { fakePushService, recordPushLogs, subscribedPlayer, theDirectory } from "./push"

const REMINDER: PingPayload = {
  kind: "reminder",
  roomId: "room-1",
  actorName: null,
  expiresAt: null,
  take: null,
}

describe("D83 the Directory logs each ping", () => {
  it("logs one line with each device's status and host", async () => {
    await fakePushService(() => 201)
    const lines = await recordPushLogs()
    const { playerId } = await subscribedPlayer(1)
    await theDirectory().ping(playerId, REMINDER)
    expect(lines).toEqual([
      {
        event: "push",
        kind: "reminder",
        pings: "on",
        devices: 1,
        results: [{ outcome: "sent", status: 201, host: "fcm.googleapis.com" }],
      },
    ])
  })

  it("logs a refused send with its status and a thrown one with none", async () => {
    const { playerId, endpoints } = await subscribedPlayer(2)
    await fakePushService((url) => (url === endpoints[0] ? 500 : "throw"))
    const lines = await recordPushLogs()
    await theDirectory().ping(playerId, REMINDER)
    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatchObject({ devices: 2 })
    const results = JSON.stringify(lines[0])
    expect(results).toContain('{"outcome":"failed","status":500')
    expect(results).toContain('{"outcome":"failed","status":null')
  })

  it("logs zero devices for a player with no subscription", async () => {
    await fakePushService(() => 201)
    const lines = await recordPushLogs()
    const { playerId } = await theDirectory().createPlayer("Player C", "fox")
    await theDirectory().ping(playerId, REMINDER)
    expect(lines).toEqual([
      { event: "push", kind: "reminder", pings: "on", devices: 0, results: [] },
    ])
  })

  it("logs that pings are off when they are not set up", async () => {
    const { playerId } = await subscribedPlayer(1)
    const lines = await recordPushLogs()
    await runInDurableObject(theDirectory(), (directory) => {
      directory.push = () => null
    })
    await theDirectory().ping(playerId, REMINDER)
    expect(lines).toEqual([{ event: "push", kind: "reminder", pings: "off" }])
  })
})
