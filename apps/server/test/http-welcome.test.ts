import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it, vi } from "vitest"
import { Room } from "../src/room"
import { theDirectory } from "./push"
import { createPlayer, createRoom, field, joinRoom, list } from "./socket"
import {
  accept,
  acceptBody,
  acceptedGuest,
  get,
  linkCodeFor,
  newClaim,
  newLink,
  post,
  setWelcomeKey,
  text,
  TEST_KEY,
} from "./welcome"

async function refusal(response: Response): Promise<unknown> {
  expect(response.status).toBe(400)
  return field(await response.json(), "code")
}

function directoryRows(query: string): Promise<Record<string, unknown>[]> {
  return runInDurableObject(theDirectory(), (_directory, state) =>
    state.storage.sql.exec(query).toArray()
  )
}

describe("D176 making the link", () => {
  it("gives /hi# and a 22 character token for the key and a link code", async () => {
    const { path } = await newLink()
    expect(path).toMatch(/^\/hi#[A-Za-z0-9_-]{22}$/)
  })

  it("refuses a wrong key and a wrong code in the same words", async () => {
    await setWelcomeKey(TEST_KEY)
    const sender = await createPlayer("Player A")
    const code = await linkCodeFor(sender.token)
    const wrongKey = await post("/api/welcome", { key: "nope", code })
    const wrongCode = await post("/api/welcome", { key: TEST_KEY, code: "00000000" })
    expect(await refusal(wrongKey)).toBe("welcome_refused")
    expect(await refusal(wrongCode)).toBe("welcome_refused")
  })

  it("a wrong key leaves the link code usable", async () => {
    await setWelcomeKey(TEST_KEY)
    const sender = await createPlayer("Player A")
    const code = await linkCodeFor(sender.token)
    await post("/api/welcome", { key: "nope", code })
    expect((await post("/api/welcome", { key: TEST_KEY, code })).status).toBe(201)
  })

  it("refuses everything when no key is set", async () => {
    await setWelcomeKey(null)
    const sender = await createPlayer("Player A")
    const code = await linkCodeFor(sender.token)
    expect(await refusal(await post("/api/welcome", { key: "", code }))).toBe("welcome_refused")
  })

  it("a new link cancels an unused one", async () => {
    const first = await newLink()
    const second = await newLink()
    const claim = newClaim()
    expect((await accept(first.token, claim)).body).toEqual({ code: "welcome_used" })
    expect((await accept(second.token, claim)).status).toBe(201)
  })

  it("stores only hashes of the token and the claim key", async () => {
    const { token } = await newLink()
    const claim = newClaim()
    await accept(token, claim)
    const stored = JSON.stringify(await directoryRows("SELECT * FROM welcome_links"))
    expect(stored).not.toContain(token)
    expect(stored).not.toContain(claim)
  })

  it("refuses a body with an extra key", async () => {
    const response = await post("/api/welcome", { key: TEST_KEY, code: "x", site: "y" })
    expect(await refusal(response)).toBe("bad_message")
  })
})

describe("D177 using the link", () => {
  it("checking it does not use it", async () => {
    const { token } = await newLink()
    const claim = newClaim()
    expect((await post("/api/welcome/check", { token, claim })).status).toBe(204)
    expect((await post("/api/welcome/check", { token, claim })).status).toBe(204)
    expect((await accept(token, claim)).status).toBe(201)
  })

  it("makes the guest, with a room the sender hosts and both sit in", async () => {
    const { sender, token } = await newLink()
    const guest = await acceptedGuest(token)
    const socket = await joinRoom(guest.roomId, guest.token)
    expect(field(socket.joinedRoom, "hostId")).toBe(sender.playerId)
    expect(field(socket.joinedRoom, "phase")).toBe("lobby")
    expect(list(field(socket.joinedRoom, "seats"))).toMatchObject([
      { id: sender.playerId, name: "Player A" },
      { id: guest.playerId, name: "Player B", avatar: "fox" },
    ])
  })

  it("puts the room in the sender's Your games at once", async () => {
    const { sender, token } = await newLink()
    const guest = await acceptedGuest(token)
    const games = list(field(await get("/api/games", sender.token), "games"))
    expect(games).toMatchObject([{ roomId: guest.roomId, status: "lobby" }])
  })

  it("D248 leaves the room off once the pair play in another one", async () => {
    const { sender, token } = await newLink()
    const guest = await acceptedGuest(token)
    const gameRoom = await createRoom(sender.token)
    const host = await joinRoom(gameRoom, sender.token)
    await joinRoom(gameRoom, guest.token)
    host.send({ type: "start" })
    await host.next("state")
    for (const player of [sender, guest]) {
      const games = list(field(await get("/api/games", player.token), "games"))
      expect(games.map((game) => field(game, "roomId"))).toEqual([gameRoom])
    }
  })

  it("refuses a second device with another claim key", async () => {
    const { token } = await newLink()
    await accept(token, newClaim())
    const claim = newClaim()
    expect((await accept(token, claim)).body).toEqual({ code: "welcome_used" })
    expect(await refusal(await post("/api/welcome/check", { token, claim }))).toBe("welcome_used")
  })

  it("refuses a token nobody made", async () => {
    expect((await accept(newClaim(), newClaim())).body).toEqual({ code: "welcome_used" })
  })

  it.each([
    ["a 21 character name", { name: "x".repeat(21) }, "invalid_name"],
    ["a bad avatar", { avatar: "No Such" }, "invalid_avatar"],
    ["a short claim key", { claim: "abc" }, "bad_message"],
    ["an extra key", { host: "a" }, "bad_message"],
  ])("refuses %s and leaves the link unused", async (_label, change, code) => {
    const { token } = await newLink()
    const claim = newClaim()
    const response = await post("/api/welcome/accept", { ...acceptBody(token, claim), ...change })
    expect(await refusal(response)).toBe(code)
    expect((await accept(token, claim)).status).toBe(201)
  })

  it("leaves the link unused when the room cannot be made", async () => {
    const { token } = await newLink()
    const claim = newClaim()
    const broken = vi.spyOn(Room.prototype, "createPair").mockImplementation(() => {
      throw new Error("room unreachable")
    })
    const failed = await accept(token, claim)
    broken.mockRestore()
    expect(failed.body).toEqual({ code: "try_again" })
    expect((await accept(token, claim)).status).toBe(201)
  })
})

describe("D193 retrying", () => {
  it("signs in to the same player and room with the same claim key", async () => {
    const { token } = await newLink()
    const claim = newClaim()
    const first = await accept(token, claim)
    const again = await accept(token, claim)
    expect(again.status).toBe(201)
    expect(field(again.body, "playerId")).toBe(field(first.body, "playerId"))
    expect(field(again.body, "roomId")).toBe(field(first.body, "roomId"))
    expect(field(again.body, "token")).not.toBe(field(first.body, "token"))
    expect((await post("/api/welcome/check", { token, claim })).status).toBe(204)
  })

  it("makes one player and one pair from two accepts at once", async () => {
    const { sender, token } = await newLink()
    const claim = newClaim()
    const [one, two] = await Promise.all([accept(token, claim), accept(token, claim)])
    expect(field(two.body, "playerId")).toBe(field(one.body, "playerId"))
    expect(field(two.body, "roomId")).toBe(field(one.body, "roomId"))
    expect(await directoryRows("SELECT * FROM pair")).toHaveLength(1)
    const games = list(field(await get("/api/games", sender.token), "games"))
    expect(games).toHaveLength(1)
  })
})

describe("D194 the newest used link", () => {
  it("replaces the pair", async () => {
    const first = await newLink()
    await acceptedGuest(first.token)
    const second = await newLink("Player C")
    const guest = await acceptedGuest(second.token)
    expect(await directoryRows("SELECT sender_id, guest_id FROM pair")).toEqual([
      { sender_id: second.sender.playerId, guest_id: guest.playerId },
    ])
  })
})

describe("A59 a retry with a new name", () => {
  it("keeps what was typed last", async () => {
    const { sender, token } = await newLink()
    const claim = newClaim()
    await accept(token, claim)
    const body = { ...acceptBody(token, claim), name: "Player C", avatar: "bear" }
    const again: unknown = await (await post("/api/welcome/accept", body)).json()
    const socket = await joinRoom(text(field(again, "roomId")), text(field(again, "token")))
    expect(list(field(socket.joinedRoom, "seats"))).toMatchObject([
      { id: sender.playerId },
      { name: "Player C", avatar: "bear" },
    ])
  })
})
