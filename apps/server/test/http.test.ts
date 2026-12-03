import { env, exports } from "cloudflare:workers"
import { runInDurableObject } from "cloudflare:test"
import { describe, expect, it } from "vitest"
import { DIRECTORY_NAME, ROOM_ID_PATTERN } from "../src/constants"

const ORIGIN = "https://onnu.test"

function post(path: string, body: string, token?: string): Promise<Response> {
  const headers: Record<string, string> = { "content-type": "application/json" }
  if (token !== undefined) headers.authorization = `Bearer ${token}`
  return exports.default.fetch(`${ORIGIN}${path}`, { method: "POST", headers, body })
}

function getMe(token: string): Promise<Response> {
  return exports.default.fetch(`${ORIGIN}/api/me`, {
    headers: { authorization: `Bearer ${token}` },
  })
}

async function codeOf(response: Response): Promise<unknown> {
  const body: unknown = await response.json()
  return typeof body === "object" && body !== null && "code" in body ? body.code : undefined
}

async function newPlayer(name: string): Promise<{ playerId: string; token: string }> {
  const response = await post("/api/players", JSON.stringify({ name, avatar: "cat" }))
  expect(response.status).toBe(201)
  const body: unknown = await response.json()
  if (
    typeof body !== "object" ||
    body === null ||
    !("playerId" in body) ||
    !("token" in body) ||
    typeof body.playerId !== "string" ||
    typeof body.token !== "string"
  ) {
    throw new Error("unexpected body")
  }
  return { playerId: body.playerId, token: body.token }
}

describe("D35 HTTP identity", () => {
  it("creates a player who can then read themself", async () => {
    const { playerId, token } = await newPlayer("  Player A ")
    const response = await getMe(token)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ id: playerId, name: "Player A", avatar: "cat" })
  })

  it("answers 401 for a wrong token", async () => {
    const response = await getMe("not-a-token")
    expect(response.status).toBe(401)
    expect(await codeOf(response)).toBe("unknown_token")
  })

  it.each([
    ["empty", ""],
    ["blank", "   "],
    ["21 characters", "x".repeat(21)],
  ])("rejects a name that is %s", async (_label, name) => {
    const response = await post("/api/players", JSON.stringify({ name, avatar: "cat" }))
    expect(response.status).toBe(400)
    expect(await codeOf(response)).toBe("invalid_name")
  })

  it("counts a flag emoji as one character of a name", async () => {
    const name = "\u{1F1EE}\u{1F1F3}".repeat(20)
    const response = await post("/api/players", JSON.stringify({ name, avatar: "cat" }))
    expect(response.status).toBe(201)
  })

  it("rejects an avatar outside the id pattern", async () => {
    const response = await post(
      "/api/players",
      JSON.stringify({ name: "Player A", avatar: "Cat!" })
    )
    expect(response.status).toBe(400)
    expect(await codeOf(response)).toBe("invalid_avatar")
  })

  it.each([
    ["an extra key", JSON.stringify({ name: "Player A", avatar: "cat", admin: true })],
    ["a missing key", JSON.stringify({ name: "Player A" })],
    ["a body that is not JSON", "{"],
    ["a 2 KB body", JSON.stringify({ name: "Player A", avatar: "x".repeat(2048) })],
  ])("rejects %s with bad_message", async (_label, body) => {
    const response = await post("/api/players", body)
    expect(response.status).toBe(400)
    expect(await codeOf(response)).toBe("bad_message")
  })
})

describe("D36 room creation", () => {
  it("creates a room for a known player", async () => {
    const { token } = await newPlayer("Player A")
    const response = await post("/api/rooms", "", token)
    expect(response.status).toBe(201)
    const body: unknown = await response.json()
    const roomId =
      typeof body === "object" && body !== null && "roomId" in body ? body.roomId : null
    expect(typeof roomId === "string" && ROOM_ID_PATTERN.test(roomId)).toBe(true)
  })

  it("answers 401 without a token", async () => {
    const response = await post("/api/rooms", "")
    expect(response.status).toBe(401)
    expect(await codeOf(response)).toBe("unknown_token")
  })
})

describe("routing", () => {
  it("answers 404 for an unknown path", async () => {
    const response = await exports.default.fetch(`${ORIGIN}/nope`)
    expect(response.status).toBe(404)
    expect(await codeOf(response)).toBe("not_found")
  })

  it("answers 404 for a socket to a malformed room id", async () => {
    const response = await exports.default.fetch(`${ORIGIN}/api/rooms/short/ws`, {
      headers: { upgrade: "websocket" },
    })
    expect(response.status).toBe(404)
  })
})

describe("A8 a Directory failure on any route", () => {
  it("GET /api/me answers try_again, 503", async () => {
    const { token } = await newPlayer("Player A")
    const directory = env.DIRECTORY.get(env.DIRECTORY.idFromName(DIRECTORY_NAME))
    await runInDurableObject(directory, (instance) => {
      instance.findPlayer = () => {
        throw new Error("directory unreachable")
      }
    })
    const response = await getMe(token)
    // The shared Directory goes back to its class's method for the tests after this one.
    await runInDurableObject(directory, (instance) => {
      Reflect.deleteProperty(instance, "findPlayer")
    })
    expect(response.status).toBe(503)
    expect(await codeOf(response)).toBe("try_again")
  })
})
