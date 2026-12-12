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

describe("D220, D222 the pair", () => {
  it("sends the two profile names where the old app expects pet names", async () => {
    const { sender, guest } = await pair()
    expect(await pairOf(sender.token)).toEqual({
      partnerId: guest.playerId,
      partnerName: "Player B",
      youCall: "Player B",
      theyCall: "Player A",
      hasNote: false,
    })
    expect(await pairOf(guest.token)).toEqual({
      partnerId: sender.playerId,
      partnerName: "Player A",
      youCall: "Player A",
      theyCall: "Player B",
      hasNote: true,
    })
  })

  it("gives anyone else no pair", async () => {
    await pair()
    const other = await createPlayer("Player C")
    expect(await pairOf(other.token)).toBeNull()
  })

  it("shows your partner your new name", async () => {
    const { sender, guest } = await pair()
    expect((await putMe(sender.token, {})).status).toBe(200)
    expect(field(await pairOf(guest.token), "youCall")).toBe("New A")
  })

  it.each([["New Pet"], [null]])("ignores the old app's pet name %j", async (petName) => {
    const { sender } = await pair()
    const response = await putMe(sender.token, { petName })
    expect(field(await response.json(), "pair", "youCall")).toBe("Player B")
  })

  it("refuses a pet name of the wrong type", async () => {
    const { sender } = await pair()
    const response = await putMe(sender.token, { petName: 1 })
    expect(field(await response.json(), "code")).toBe("bad_message")
  })

  it("accepts the titles the old welcome page sends, and ignores them", async () => {
    const { token } = await newLink()
    const body = { ...acceptBody(token, newClaim()), senderCalls: "Pet B", guestCalls: "Pet A" }
    const accepted: unknown = await (await post("/api/welcome/accept", body)).json()
    const guestToken = field(accepted, "token")
    if (typeof guestToken !== "string") throw new Error("expected a token")
    expect(field(await pairOf(guestToken), "youCall")).toBe("Player A")
  })
})
