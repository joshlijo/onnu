import { describe, expect, it } from "vitest"
import { createPlayer, createRoom, readGames, readMe } from "../src/api"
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
    const fetchFn = fakeFetch(
      jsonResponse(200, { id: "a", name: "Player A", avatar: "cat", pair: null })
    )
    const result = await readMe(TOKEN, fetchFn)
    expect(result).toEqual({
      ok: true,
      value: { id: "a", name: "Player A", avatar: "cat", pair: null },
    })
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

describe("D91 readGames", () => {
  it("readGames sends the bearer token to GET /api/games", async () => {
    const games = [
      {
        roomId: "room-1",
        members: [{ id: "b", name: "Player B", avatar: "cat" }],
        status: "their-turn",
        turnId: "b",
        turnName: "Player B",
      },
    ]
    const fetchFn = fakeFetch(jsonResponse(200, { games }))
    const result = await readGames(TOKEN, fetchFn)
    expect(result).toEqual({ ok: true, value: { games } })
    const request = fetchFn.requests[0]
    expect(request?.method).toBe("GET")
    expect(new URL(request?.url ?? "").pathname).toBe("/api/games")
    expect(request?.headers.get("authorization")).toBe(`Bearer ${TOKEN}`)
  })

  it("a game with an unknown status or an extra key is bad_message", async () => {
    const bad = { roomId: "r", members: [], status: "winning", turnId: null, turnName: null }
    expect(await readGames(TOKEN, fakeFetch(jsonResponse(200, { games: [bad] })))).toEqual({
      ok: false,
      code: "bad_message",
    })
    const extra = {
      roomId: "r",
      members: [],
      status: "lobby",
      turnId: null,
      turnName: null,
      hand: [],
    }
    expect(await readGames(TOKEN, fakeFetch(jsonResponse(200, { games: [extra] })))).toEqual({
      ok: false,
      code: "bad_message",
    })
  })

  it("their-turn with no name is bad_message", async () => {
    const nameless = {
      roomId: "r",
      members: [],
      status: "their-turn",
      turnId: null,
      turnName: null,
    }
    expect(await readGames(TOKEN, fakeFetch(jsonResponse(200, { games: [nameless] })))).toEqual({
      ok: false,
      code: "bad_message",
    })
  })
})
