import { exports } from "cloudflare:workers"
import { describe, expect, it } from "vitest"
import { TEST_ORIGIN } from "./push"
import { createPlayer, field } from "./socket"
import { acceptBody, acceptedGuest, get, newClaim, newLink, post } from "./welcome"

function putMe(token: string, change: Record<string, unknown>): Promise<Response> {
  return exports.default.fetch(`${TEST_ORIGIN}/api/me`, {
    method: "PUT",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ name: "New A", avatar: "cat", ...change }),
  })
}

async function pair() {
  const { sender, token } = await newLink()
  const guest = await acceptedGuest(token)
  return { sender, guest }
}

const pairOf = async (token: string) => field(await get("/api/me", token), "pair")

describe("D220 the pair", () => {
  it("gives each of the pair their partner's id and whether they have the note", async () => {
    const { sender, guest } = await pair()
    expect(await pairOf(sender.token)).toEqual({ partnerId: guest.playerId, hasNote: false })
    expect(await pairOf(guest.token)).toEqual({ partnerId: sender.playerId, hasNote: true })
  })

  it("gives anyone else no pair", async () => {
    await pair()
    const other = await createPlayer("Player C")
    expect(await pairOf(other.token)).toBeNull()
  })

  it("refuses the old app's pet name", async () => {
    const { sender } = await pair()
    const response = await putMe(sender.token, { petName: null })
    expect(field(await response.json(), "code")).toBe("bad_message")
  })

  it("refuses the old welcome page's titles", async () => {
    const { token } = await newLink()
    const body = { ...acceptBody(token, newClaim()), senderCalls: "Pet B", guestCalls: "Pet A" }
    const response = await post("/api/welcome/accept", body)
    expect(field(await response.json(), "code")).toBe("bad_message")
  })
})
