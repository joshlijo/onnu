import { describe, expect, it } from "vitest"
import type { PingPayload } from "@onnu/protocol"
import { PING_WORDS } from "../src/content/pings"
import { notificationFor, notificationOptions, PING_ICON } from "../src/sw/notification"

const ROOM = "abcdefghijklmnopqrstuv"
// 09:00 UTC is 14:30 IST.
const EXPIRES = Date.parse("2026-11-28T09:00:00Z")

function payload(overrides: Partial<PingPayload>): PingPayload {
  return { kind: "turn", roomId: ROOM, actorName: null, expiresAt: null, take: null, ...overrides }
}

describe("D71 ping words", () => {
  it("a turn ping names the mover", () => {
    const shown = notificationFor(payload({ actorName: "Player A" }))
    expect(shown.title).toBe(PING_WORDS.title)
    expect(shown.body).toBe(PING_WORDS.turnBy("Player A"))
    expect(notificationFor(payload({})).body).toBe(PING_WORDS.turn)
  })

  it("D201 a turn ping with cards waiting names the card and the count", () => {
    const kovam = payload({ actorName: "Player A", take: { reason: "kovam", count: 1 } })
    expect(notificationFor(kovam).body).toBe("Kovam! You have 1 card to take")
    const konjo = payload({ take: { reason: "konjo", count: 2 } })
    expect(notificationFor(konjo).body).toBe("Konjo! You have 2 cards to take")
  })

  it("a reminder has no name", () => {
    expect(notificationFor(payload({ kind: "reminder", actorName: "Player A" })).body).toBe(
      PING_WORDS.reminder
    )
  })

  it("an ending ping shows the expiry time in IST", () => {
    const shown = notificationFor(payload({ kind: "ending", expiresAt: EXPIRES }))
    expect(shown.body).toBe(PING_WORDS.ending("14:30"))
    expect(shown.body).toContain("14:30")
  })

  it("a held turn ping with a warning shows both", () => {
    const shown = notificationFor(payload({ actorName: "Player A", expiresAt: EXPIRES }))
    expect(shown.body).toContain(PING_WORDS.turnBy("Player A"))
    expect(shown.body).toContain(PING_WORDS.ending("14:30"))
  })

  it("the tag is the room id and the url its room link", () => {
    const shown = notificationFor(payload({}))
    expect(shown.tag).toBe(ROOM)
    expect(shown.url).toBe(`/r/${ROOM}`)
  })
})

describe("D67 a newer ping replaces an older one out loud", () => {
  it("the options renotify, so a reminder replacing an unread turn ping still buzzes", () => {
    const shown = notificationFor(payload({ kind: "reminder" }))
    expect(notificationOptions(shown)).toEqual({
      body: shown.body,
      tag: ROOM,
      renotify: true,
      icon: PING_ICON,
      data: { url: `/r/${ROOM}` },
    })
  })

  it("the options show the app icon, not the letter Android draws without one (D71, A22)", () => {
    const options = notificationOptions(notificationFor(payload({})))
    expect(options.icon).toBe("/icons/icon-192.png")
  })
})
