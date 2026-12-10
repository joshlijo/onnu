import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { App } from "../src/app"
import { PROFILE } from "../src/content/profile"
import { readToken, saveToken } from "../src/device-token"
import { PHONE_QUERY } from "../src/places/scene-shape"
import { navigate } from "../src/route"
import { fakeFetch, jsonResponse } from "./fake-fetch"

const ROOM_PATH = "/r/abcdefghijklmnopqrstuv"
const ME = { id: "a", name: "Player A", avatar: "cat", pair: null }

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
    render(<App fetchFn={fakeFetch(jsonResponse(200, ME))} storage={window.localStorage} />)
    expect(await screen.findByRole("button", { name: PROFILE.open("Player A") })).not.toBeNull()
  })

  it("a server it cannot reach keeps the token and offers a retry", async () => {
    saveToken(window.localStorage, "good-token")
    render(<App fetchFn={fakeFetch(new TypeError("offline"))} storage={window.localStorage} />)
    await screen.findByTestId("me-retry")
    expect(readToken(window.localStorage)).toBe("good-token")
  })
})

describe("D171 app", () => {
  it("a known token at /me shows the profile", async () => {
    window.history.replaceState(null, "", "/me")
    saveToken(window.localStorage, "good-token")
    render(<App fetchFn={fakeFetch(jsonResponse(200, ME))} storage={window.localStorage} />)
    await screen.findByTestId("profile")
    expect(window.location.pathname).toBe("/me")
  })

  it("no token at /me asks for a name and keeps the address", () => {
    window.history.replaceState(null, "", "/me")
    render(<App fetchFn={fakeFetch()} storage={window.localStorage} />)
    expect(screen.queryByTestId("identity")).not.toBeNull()
    expect(window.location.pathname).toBe("/me")
  })

  it("D191: Link a device opens from the profile at its own address", async () => {
    window.history.replaceState(null, "", "/me")
    saveToken(window.localStorage, "good-token")
    render(<App fetchFn={fakeFetch(jsonResponse(200, ME))} storage={window.localStorage} />)
    fireEvent.click(await screen.findByTestId("link-device-open"))
    expect(screen.queryByTestId("link-device")).not.toBeNull()
    expect(window.location.pathname).toBe("/me/link")
  })

  it("D191: its back button returns to the profile", async () => {
    window.history.replaceState(null, "", "/me/link")
    saveToken(window.localStorage, "good-token")
    render(<App fetchFn={fakeFetch(jsonResponse(200, ME))} storage={window.localStorage} />)
    fireEvent.click(await screen.findByTestId("link-back"))
    expect(screen.queryByTestId("profile")).not.toBeNull()
    expect(window.location.pathname).toBe("/me")
  })

  it("the album and the rules open from their own addresses", async () => {
    window.history.replaceState(null, "", "/me/album")
    saveToken(window.localStorage, "good-token")
    render(<App fetchFn={fakeFetch(jsonResponse(200, ME))} storage={window.localStorage} />)
    await screen.findByTestId("album")
    act(() => {
      navigate("/me/rules")
    })
    expect(screen.queryByTestId("rules")).not.toBeNull()
  })
})

const THREE_GAMES = {
  games: [0, 1, 2].map((index) => ({
    roomId: `abcdefghijklmnopqrst0${String(index)}`,
    members: [{ id: "b", name: "Player B", avatar: "cat" }],
    status: "lobby",
    turnId: null,
    turnName: null,
  })),
}

describe("D187 app", () => {
  it("on a phone, Home leads to all games and each row is there", async () => {
    // Every media query matches, so the app takes this window for a phone.
    const real = window.matchMedia.bind(window)
    const spy = vi.spyOn(window, "matchMedia").mockImplementation((query) => {
      const list = real(query)
      Object.defineProperty(list, "matches", { value: query === PHONE_QUERY })
      return list
    })
    window.history.replaceState(null, "", "/")
    saveToken(window.localStorage, "good-token")
    const fetchFn = fakeFetch(
      jsonResponse(200, ME),
      jsonResponse(200, THREE_GAMES),
      jsonResponse(200, THREE_GAMES)
    )
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    fireEvent.click(await screen.findByTestId("all-games"))
    expect(window.location.pathname).toBe("/games")
    await waitFor(() => {
      expect(screen.getAllByTestId("game-row")).toHaveLength(3)
    })
    spy.mockRestore()
  })
})
