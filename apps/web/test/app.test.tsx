import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { App } from "../src/app"
import { readToken, saveToken } from "../src/device-token"
import { fakeFetch, jsonResponse } from "./fake-fetch"

const ROOM_PATH = "/r/abcdefghijklmnopqrstuv"

describe("D47 app", () => {
  it("no token shows the identity screen", () => {
    render(<App fetchFn={fakeFetch()} storage={window.localStorage} />)
    expect(screen.queryByTestId("identity")).not.toBeNull()
  })

  it("an unknown token goes back to the identity screen and keeps the room", async () => {
    window.history.replaceState(null, "", ROOM_PATH)
    saveToken(window.localStorage, "stale-token")
    const fetchFn = fakeFetch(jsonResponse(401, { code: "unknown_token" }))
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    await screen.findByTestId("identity")
    expect(readToken(window.localStorage)).toBeNull()
    expect(window.location.pathname).toBe(ROOM_PATH)
  })

  it("a malformed room link is rewritten to /", () => {
    window.history.replaceState(null, "", "/r/abc")
    render(<App fetchFn={fakeFetch()} storage={window.localStorage} />)
    expect(window.location.pathname).toBe("/")
  })

  it("a known token shows home with the player's name", async () => {
    saveToken(window.localStorage, "good-token")
    const fetchFn = fakeFetch(jsonResponse(200, { id: "a", name: "Player A", avatar: "cat" }))
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    expect((await screen.findByTestId("home")).textContent).toContain("Player A")
  })

  it("a server it cannot reach keeps the token and offers a retry", async () => {
    saveToken(window.localStorage, "good-token")
    render(<App fetchFn={fakeFetch(new TypeError("offline"))} storage={window.localStorage} />)
    await screen.findByTestId("me-retry")
    expect(readToken(window.localStorage)).toBe("good-token")
  })
})
