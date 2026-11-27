import { describe, expect, it } from "vitest"
import { createPlayer, createRoom, readMe } from "../src/api"
import { fakeFetch, jsonResponse } from "./fake-fetch"

const TOKEN = "test-token"

describe("D35 api", () => {
  it("createPlayer posts name and avatar as JSON and returns the token", async () => {
    const fetchFn = fakeFetch(jsonResponse(201, { playerId: "a", token: TOKEN }))
    const result = await createPlayer("Player A", "cat", fetchFn)
    expect(result).toEqual({ ok: true, value: { playerId: "a", token: TOKEN } })
    const request = fetchFn.requests[0]
    expect(request?.method).toBe("POST")
    expect(new URL(request?.url ?? "").pathname).toBe("/api/players")
    expect(request?.headers.get("content-type")).toBe("application/json")
    expect(await request?.json()).toEqual({ name: "Player A", avatar: "cat" })
  })

  it("readMe sends the bearer header", async () => {
    const fetchFn = fakeFetch(jsonResponse(200, { id: "a", name: "Player A", avatar: "cat" }))
    const result = await readMe(TOKEN, fetchFn)
    expect(result).toEqual({ ok: true, value: { id: "a", name: "Player A", avatar: "cat" } })
    expect(fetchFn.requests[0]?.headers.get("authorization")).toBe(`Bearer ${TOKEN}`)
  })

  it("createRoom posts with the bearer header and returns the room id", async () => {
    const fetchFn = fakeFetch(jsonResponse(201, { roomId: "abcdefghijklmnopqrstuv" }))
    const result = await createRoom(TOKEN, fetchFn)
    expect(result).toEqual({ ok: true, value: { roomId: "abcdefghijklmnopqrstuv" } })
    expect(fetchFn.requests[0]?.method).toBe("POST")
    expect(fetchFn.requests[0]?.headers.get("authorization")).toBe(`Bearer ${TOKEN}`)
  })

  it("a 401 returns unknown_token", async () => {
    const fetchFn = fakeFetch(jsonResponse(401, { code: "unknown_token" }))
    expect(await readMe(TOKEN, fetchFn)).toEqual({ ok: false, code: "unknown_token" })
  })

  it("a 400 returns the server's code", async () => {
    const fetchFn = fakeFetch(jsonResponse(400, { code: "invalid_name" }))
    expect(await createPlayer(" ", "cat", fetchFn)).toEqual({ ok: false, code: "invalid_name" })
  })

  it("a thrown fetch returns network", async () => {
    const fetchFn = fakeFetch(new TypeError("offline"))
    expect(await readMe(TOKEN, fetchFn)).toEqual({ ok: false, code: "network" })
  })

  it("an error page that is not JSON returns network (proxy or server down)", async () => {
    const fetchFn = fakeFetch(new Response("", { status: 500 }))
    expect(await createPlayer("Player A", "cat", fetchFn)).toEqual({ ok: false, code: "network" })
  })

  it("a body with extra keys returns bad_message", async () => {
    const fetchFn = fakeFetch(jsonResponse(200, { id: "a", name: "A", avatar: "cat", x: 1 }))
    expect(await readMe(TOKEN, fetchFn)).toEqual({ ok: false, code: "bad_message" })
  })

  it("a body that is not JSON returns bad_message", async () => {
    const fetchFn = fakeFetch(new Response("<html>", { status: 200 }))
    expect(await readMe(TOKEN, fetchFn)).toEqual({ ok: false, code: "bad_message" })
  })
})
