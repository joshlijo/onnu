import { exports } from "cloudflare:workers"
import { describe, expect, it } from "vitest"
import type { PingPayload } from "@onnu/protocol"
import { pingName } from "../src/directory-pair"
import { runInDurableObject } from "cloudflare:test"
import { TEST_ORIGIN, theDirectory } from "./push"
import { createPlayer, field, list } from "./socket"
import { acceptedGuest, get, newLink } from "./welcome"

function putMe(token: string, petName: string | null): Promise<Response> {
  return exports.default.fetch(`${TEST_ORIGIN}/api/me`, {
    method: "PUT",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ name: "Player A", avatar: "cat", petName }),
  })
}

// A pair as the welcome link makes it: the sender sees "Pet B", the guest sees "Pet A".
async function pair() {
  const { sender, token } = await newLink()
  const guest = await acceptedGuest(token)
  return { sender, guest }
}

const pairOf = async (token: string) => field(await get("/api/me", token), "pair")

// The name a turn ping from `actorId` would carry to `recipientId`.
function nameInPing(
  recipientId: string,
  actorId: string | null,
  actorName: PingPayload["actorName"]
) {
  return runInDurableObject(theDirectory(), (_directory, state) =>
    pingName(state.storage.sql, recipientId, actorId, actorName)
  )
}

describe("D175 pet names", () => {
  it("gives each of the pair their partner and what they are called", async () => {
    const { sender, guest } = await pair()
    expect(await pairOf(sender.token)).toEqual({
      partnerId: guest.playerId,
      partnerName: "Player B",
      youCall: "Pet B",
      theyCall: "Pet A",
      hasNote: false,
    })
    expect(await pairOf(guest.token)).toEqual({
      partnerId: sender.playerId,
      partnerName: "Player A",
      youCall: "Pet A",
      theyCall: "Pet B",
      hasNote: true,
    })
  })

  it("gives anyone else no pair", async () => {
    await pair()
    const other = await createPlayer("Player C")
    expect(await pairOf(other.token)).toBeNull()
  })

  it("saving a pet name changes what you see for them, and what they are called", async () => {
    const { sender, guest } = await pair()
    const response = await putMe(sender.token, "  New Pet ")
    expect(field(await response.json(), "pair", "youCall")).toBe("New Pet")
    expect(field(await pairOf(sender.token), "theyCall")).toBe("Pet A")
    expect(field(await pairOf(guest.token), "theyCall")).toBe("New Pet")
  })

  it("leaves the pet name alone when none is sent", async () => {
    const { sender } = await pair()
    await putMe(sender.token, null)
    expect(field(await pairOf(sender.token), "youCall")).toBe("Pet B")
  })

  it("ignores a pet name from outside the pair", async () => {
    const { sender, guest } = await pair()
    const other = await createPlayer("Player C")
    expect((await putMe(other.token, "Mine now")).status).toBe(200)
    expect(field(await pairOf(sender.token), "youCall")).toBe("Pet B")
    expect(field(await pairOf(guest.token), "youCall")).toBe("Pet A")
  })

  it.each([" ", "x".repeat(21)])("refuses the pet name %j", async (petName) => {
    const { sender } = await pair()
    const response = await putMe(sender.token, petName)
    expect(field(await response.json(), "code")).toBe("invalid_name")
  })
})

describe("D195 the swap on the server", () => {
  it("gives the turn ping to one of the pair the pet name", async () => {
    const { sender, guest } = await pair()
    expect(await nameInPing(guest.playerId, sender.playerId, "Player A")).toBe("Pet A")
    expect(await nameInPing(sender.playerId, guest.playerId, "Player B")).toBe("Pet B")
  })

  it("gives a third player the real name, in either direction", async () => {
    const { sender } = await pair()
    const other = await createPlayer("Player C")
    expect(await nameInPing(other.playerId, sender.playerId, "Player A")).toBe("Player A")
    expect(await nameInPing(sender.playerId, other.playerId, "Player C")).toBe("Player C")
  })

  it("keeps a ping with no mover as it is", async () => {
    const { sender } = await pair()
    expect(await nameInPing(sender.playerId, null, null)).toBeNull()
  })

  it("lists member ids and whose turn it is in Your games", async () => {
    const { sender, guest } = await pair()
    const [game] = list(field(await get("/api/games", sender.token), "games"))
    expect(list(field(game, "members"))).toMatchObject([{ id: guest.playerId }])
    expect(field(game, "turnId")).toBeNull()
  })
})
