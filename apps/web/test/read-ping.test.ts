import { describe, expect, it } from "vitest"
import { readPing } from "../src/sw/read-ping"

const PING = {
  kind: "ending",
  roomId: "room-1",
  actorName: null,
  expiresAt: 1_800_000_000_000,
  take: null,
}

describe("D71 ping payload", () => {
  it("accepts a ping payload", () => {
    expect(readPing(PING)).toEqual(PING)
    expect(readPing({ ...PING, kind: "turn", actorName: "Player A", expiresAt: null })).toEqual({
      ...PING,
      kind: "turn",
      actorName: "Player A",
      expiresAt: null,
    })
  })

  it("D201 accepts what is waiting to be taken", () => {
    const ping = { ...PING, kind: "turn", take: { reason: "kovam", count: 1 } }
    expect(readPing(ping)).toEqual(ping)
  })

  it.each([
    { reason: "luck", count: 1 },
    { reason: "kovam", count: "1" },
    { reason: "kovam", count: 1, cardId: "red-1-1" },
    { reason: "kovam" },
    "kovam",
  ])("D201 refuses a take of %j", (take) => {
    expect(readPing({ ...PING, take })).toBeNull()
  })

  it("rejects an unknown kind, an extra key or a missing room id", () => {
    expect(readPing({ ...PING, kind: "card" })).toBeNull()
    expect(readPing({ ...PING, hand: [] })).toBeNull()
    const { roomId, ...noRoom } = PING
    expect(roomId).toBe("room-1")
    expect(readPing(noRoom)).toBeNull()
    expect(readPing({ ...PING, roomId: "" })).toBeNull()
    expect(readPing({ ...PING, expiresAt: "soon" })).toBeNull()
    expect(readPing("text")).toBeNull()
  })
})
