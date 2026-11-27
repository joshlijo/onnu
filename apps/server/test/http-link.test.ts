import { exports } from "cloudflare:workers"
import { describe, expect, it } from "vitest"
import { TEST_ORIGIN } from "./push"
import { createPlayer, createRoom, field, joinRoom, list } from "./socket"

function call(path: string, token?: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = { "content-type": "application/json" }
  if (token !== undefined) headers.authorization = `Bearer ${token}`
  const init: RequestInit = { method: "POST", headers }
  if (body !== undefined) init.body = JSON.stringify(body)
  return exports.default.fetch(`${TEST_ORIGIN}${path}`, init)
}

async function linkCodeFor(token: string): Promise<{ code: string; expiresAt: number }> {
  const response = await call("/api/link-codes", token)
  expect(response.status).toBe(201)
  const body: unknown = await response.json()
  const code = field(body, "code")
  const expiresAt = field(body, "expiresAt")
  if (typeof code !== "string" || typeof expiresAt !== "number") throw new Error("bad body")
  return { code, expiresAt }
}

describe("D76 linking over HTTP", () => {
  it("the new device's token works for hello and GET /api/me", async () => {
    const a = await createPlayer("Player A")
    const { code } = await linkCodeFor(a.token)
    const response = await call("/api/devices", undefined, { code })
    expect(response.status).toBe(201)
    const body: unknown = await response.json()
    expect(field(body, "playerId")).toBe(a.playerId)
    const token = field(body, "token")
    if (typeof token !== "string") throw new Error("no token")
    expect(token).not.toBe(a.token)
    const me = await exports.default.fetch(`${TEST_ORIGIN}/api/me`, {
      headers: { authorization: `Bearer ${token}` },
    })
    expect(field(await me.json(), "id")).toBe(a.playerId)
    const socket = await joinRoom(await createRoom(a.token), token)
    const [seat] = list(field(socket.joinedRoom, "seats"))
    expect(field(seat, "id")).toBe(a.playerId)
  })

  it("a wrong code is invalid_code", async () => {
    for (const code of ["ZZZZ-ZZZZ", "short"]) {
      const response = await call("/api/devices", undefined, { code })
      expect(response.status).toBe(400)
      expect(field(await response.json(), "code")).toBe("invalid_code")
    }
    for (const body of [{ code: "ZZZZ-ZZZZ", token: "x" }, { code: 42 }]) {
      const response = await call("/api/devices", undefined, body)
      expect(field(await response.json(), "code")).toBe("bad_message")
    }
  })

  it("making a code needs a token", async () => {
    const response = await call("/api/link-codes")
    expect(response.status).toBe(401)
    expect(field(await response.json(), "code")).toBe("unknown_token")
  })
})
