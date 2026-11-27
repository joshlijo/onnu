import { describe, expect, it } from "vitest"
import { readPing } from "../src/sw/read-ping"

const PING = { kind: "ending", roomId: "room-1", actorName: null, expiresAt: 1_800_000_000_000 }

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

  it("rejects an unknown kind, an extra key or a missing room id", () => {
    expect(readPing({ ...PING, kind: "card" })).toBeNull()
    expect(readPing({ ...PING, hand: [] })).toBeNull()
    expect(readPing({ kind: PING.kind, actorName: null, expiresAt: PING.expiresAt })).toBeNull()
    expect(readPing({ ...PING, roomId: "" })).toBeNull()
    expect(readPing({ ...PING, expiresAt: "soon" })).toBeNull()
    expect(readPing("text")).toBeNull()
  })
})
