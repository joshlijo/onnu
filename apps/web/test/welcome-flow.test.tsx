import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { App } from "../src/app"
import { WELCOME } from "../src/content/welcome"
import { readToken, saveToken } from "../src/device-token"
import { errorText, NETWORK_TEXT } from "../src/room/error-text"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { fakePlatform } from "./fake-push"

const TOKEN = "abcdefghijklmnopqrstuv"
const ROOM_ID = "vutsrqponmlkjihgfedcba"
const ACCEPTED = { playerId: "b", token: "new-token", roomId: ROOM_ID }
const ME = { id: "b", name: "Player B", avatar: "cat", pair: null }
const open = () => new Response(null, { status: 204 })

function arrive(...answers: (Response | Error)[]) {
  window.history.replaceState(null, "", `/hi#${TOKEN}`)
  const fetchFn = fakeFetch(...answers)
  render(<App fetchFn={fetchFn} storage={window.localStorage} />)
  return fetchFn
}

async function toNameScreen(): Promise<void> {
  fireEvent.click(await screen.findByRole("button", { name: WELCOME.tapToOpen }))
  fireEvent.click(screen.getByRole("button", { name: WELCOME.go }))
}

function saveName(): void {
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Player B" } })
  fireEvent.click(screen.getByTestId("identity-continue"))
}

async function bodyOf(request: Request | undefined): Promise<Record<string, unknown>> {
  const body: unknown = await request?.clone().json()
  if (typeof body !== "object" || body === null) throw new Error("no body")
  return { ...body }
}

describe("D177 her first open", () => {
  it("shows the envelope, then on a tap the letter, then the name screen", async () => {
    arrive(open())
    expect(screen.queryByTestId("letter")).toBeNull()
    fireEvent.click(await screen.findByRole("button", { name: WELCOME.tapToOpen }))
    const letter = screen.getByTestId("letter")
    for (const paragraph of WELCOME.note) expect(letter.textContent).toContain(paragraph)
    fireEvent.click(screen.getByRole("button", { name: WELCOME.go }))
    expect(screen.queryByTestId("identity")).not.toBeNull()
    expect(screen.queryByTestId("have-code")).toBeNull()
  })

  it("on an iPhone in Safari puts the steps between the letter and the name", async () => {
    window.history.replaceState(null, "", `/hi#${TOKEN}`)
    const platform = fakePlatform({ ios: true, standalone: false, hasPushManager: false })
    render(<App fetchFn={fakeFetch(open())} storage={window.localStorage} platform={platform} />)
    await toNameScreen()
    expect(screen.queryByTestId("identity")).toBeNull()
    // D196: the link works once, so the steps say where to finish.
    expect(screen.queryByText(WELCOME.carryOnInApp)).not.toBeNull()
    fireEvent.click(screen.getByTestId("install-skip"))
    expect(screen.queryByTestId("identity")).not.toBeNull()
  })

  // The iPhone home-screen app opens the address it was added from.
  it("keeps the token in the address until the name is saved", async () => {
    arrive(open())
    await toNameScreen()
    expect(window.location.hash).toBe(`#${TOKEN}`)
  })

  it("saving the name uses the link and opens the new room", async () => {
    const fetchFn = arrive(open(), jsonResponse(201, ACCEPTED), jsonResponse(200, ME))
    await toNameScreen()
    saveName()
    await waitFor(() => {
      expect(window.location.pathname).toBe(`/r/${ROOM_ID}`)
    })
    expect(readToken(window.localStorage)).toBe("new-token")
    const sent = await bodyOf(fetchFn.requests[1])
    expect(sent).toMatchObject({ token: TOKEN, name: "Player B", avatar: "cat" })
    // Nothing else goes: no starting pet names (D220).
    expect(sent).not.toHaveProperty("senderCalls")
    expect(sent).not.toHaveProperty("guestCalls")
  })

  it("shows a used link's line on the name screen, at /", async () => {
    arrive(jsonResponse(400, { code: "welcome_used" }))
    expect((await screen.findByRole("alert")).textContent).toBe(errorText("welcome_used"))
    expect(window.location.pathname).toBe("/")
    expect(window.location.hash).toBe("")
  })

  it("goes Home with the line when the link is used before the name is saved", async () => {
    arrive(open(), jsonResponse(400, { code: "welcome_used" }))
    await toNameScreen()
    saveName()
    await waitFor(() => {
      expect(window.location.pathname).toBe("/")
    })
    expect(window.location.hash).toBe("")
    expect(screen.getByRole("alert").textContent).toBe(errorText("welcome_used"))
    expect(screen.queryByTestId("have-code")).not.toBeNull()
  })

  it("offers a retry when the server cannot be reached, and keeps the link", async () => {
    arrive(new TypeError("offline"), open())
    fireEvent.click(await screen.findByRole("button", { name: /retry|try again/i }))
    expect(await screen.findByRole("button", { name: WELCOME.tapToOpen })).not.toBeNull()
    expect(window.location.hash).toBe(`#${TOKEN}`)
  })

  it("with no token in the address asks for the link again, not a name", () => {
    window.history.replaceState(null, "", "/hi")
    const fetchFn = fakeFetch()
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    expect(screen.queryByTestId("lost-link")).not.toBeNull()
    expect(screen.queryByTestId("identity")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: WELCOME.lostNew }))
    expect(window.location.pathname).toBe("/")
    expect(screen.queryByTestId("identity")).not.toBeNull()
    expect(fetchFn.requests).toHaveLength(0)
  })
})

describe("D192 a device that has a player", () => {
  it("goes straight Home and never asks about the link", async () => {
    saveToken(window.localStorage, "good-token")
    const fetchFn = arrive(jsonResponse(200, ME), jsonResponse(200, { games: [] }))
    expect(await screen.findByTestId("home")).not.toBeNull()
    expect(window.location.pathname).toBe("/")
    const paths = fetchFn.requests.map((request) => new URL(request.url).pathname)
    expect(paths.filter((path) => path.startsWith("/api/welcome"))).toEqual([])
  })

  it("with a token the server has forgotten, reads the link as new", async () => {
    saveToken(window.localStorage, "stale-token")
    arrive(jsonResponse(401, { code: "unknown_token" }), open())
    expect(await screen.findByRole("button", { name: WELCOME.tapToOpen })).not.toBeNull()
  })
})

describe("D193 retrying", () => {
  it("sends the same claim key again after a lost reply", async () => {
    const fetchFn = arrive(
      open(),
      new TypeError("offline"),
      jsonResponse(201, ACCEPTED),
      jsonResponse(200, ME)
    )
    await toNameScreen()
    saveName()
    expect((await screen.findByRole("alert")).textContent).toBe(NETWORK_TEXT)
    fireEvent.click(screen.getByTestId("identity-continue"))
    await waitFor(() => {
      expect(window.location.pathname).toBe(`/r/${ROOM_ID}`)
    })
    const [check, first, second] = await Promise.all(fetchFn.requests.slice(0, 3).map(bodyOf))
    expect(first?.claim).toBe(check?.claim)
    expect(second?.claim).toBe(check?.claim)
    expect(check?.claim).toMatch(/^[A-Za-z0-9_-]{22}$/)
  })
})
