import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { StrictMode } from "react"
import { describe, expect, it } from "vitest"
import { LINKING } from "../src/content/linking"
import { App } from "../src/app"
import { readToken, saveToken } from "../src/device-token"
import { ERROR_TEXT } from "../src/room/error-text"
import { LinkDeviceScreen } from "../src/screens/link-device-screen"
import { QrCode } from "../src/ui/qr-code"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { fakePlatform } from "./fake-push"

const CODE = "K7QD92XM"
const LINKED = { playerId: "a", token: "second-device-token" }
const ME = { id: "a", name: "Player A", avatar: "cat", pair: null }

const VALID_MS = 10 * 60_000

// The expiry is relative to now: the screen puts it on a timer, and a browser fires a timer
// of more than 24.8 days at once.
function codeResponse(code = CODE): Response {
  return jsonResponse(201, { code, expiresAt: Date.now() + VALID_MS })
}

function renderApp(fetchFn: typeof fetch) {
  return render(<App fetchFn={fetchFn} storage={window.localStorage} platform={fakePlatform()} />)
}

describe("D76 linking a device", () => {
  it("D76 Link a device shows a QR of the link and the code in two fours", async () => {
    const fetchFn = fakeFetch(codeResponse())
    const { container } = render(
      <LinkDeviceScreen token="t" fetchFn={fetchFn} onBack={() => undefined} />
    )
    expect(await screen.findByText("K7QD-92XM")).not.toBeNull()
    expect(fetchFn.requests[0]?.headers.get("authorization")).toBe("Bearer t")
    const shown = container.querySelector("[data-testid='qr-code']")?.outerHTML
    const { container: expected } = render(
      <QrCode text={`${window.location.origin}/link#${CODE}`} size={220} />
    )
    expect(shown).toBe(expected.querySelector("[data-testid='qr-code']")?.outerHTML)
  })

  it("opening the screen makes one code, even under StrictMode", async () => {
    const fetchFn = fakeFetch(codeResponse(), codeResponse("ABCDEFGH"))
    render(
      <StrictMode>
        <LinkDeviceScreen token="t" fetchFn={fetchFn} onBack={() => undefined} />
      </StrictMode>
    )
    expect(await screen.findByText("K7QD-92XM")).not.toBeNull()
    expect(fetchFn.requests).toHaveLength(1)
  })

  it("a code past its 5 minutes says so and hides the QR", async () => {
    const soon = jsonResponse(201, { code: CODE, expiresAt: Date.now() + 50 })
    render(<LinkDeviceScreen token="t" fetchFn={fakeFetch(soon)} onBack={() => undefined} />)
    expect(await screen.findByText("K7QD-92XM")).not.toBeNull()
    expect(await screen.findByText(LINKING.expired)).not.toBeNull()
    expect(screen.queryByTestId("qr-code")).toBeNull()
    expect(screen.queryByText("K7QD-92XM")).toBeNull()
  })

  it("New code asks for a fresh one", async () => {
    const fetchFn = fakeFetch(codeResponse(), codeResponse("ABCDEFGH"))
    render(<LinkDeviceScreen token="t" fetchFn={fetchFn} onBack={() => undefined} />)
    fireEvent.click(await screen.findByTestId("new-code"))
    expect(await screen.findByText("ABCD-EFGH")).not.toBeNull()
    expect(fetchFn.requests).toHaveLength(2)
  })

  it("I have a code redeems it and opens Home", async () => {
    const fetchFn = fakeFetch(jsonResponse(201, LINKED), jsonResponse(200, ME))
    renderApp(fetchFn)
    fireEvent.click(screen.getByTestId("have-code"))
    fireEvent.change(screen.getByTestId("code-input"), { target: { value: "k7qd-92xm" } })
    fireEvent.click(screen.getByTestId("code-submit"))
    await screen.findByTestId("home")
    expect(readToken(window.localStorage)).toBe(LINKED.token)
    expect(await fetchFn.requests[0]?.json()).toEqual({ code: "k7qd-92xm" })
  })

  it("a /link fragment is cleared from the address bar before the request is sent", async () => {
    window.history.replaceState(null, "", `/link#${CODE}`)
    const seenAt: string[] = []
    const answers = [jsonResponse(201, LINKED), jsonResponse(200, ME)]
    const fetchFn: typeof fetch = (input, init) => {
      seenAt.push(window.location.href)
      const request = new Request(input, init)
      if (request.url.endsWith("/api/devices"))
        void request.json().then((body) => seenAt.push(JSON.stringify(body)))
      return Promise.resolve(answers.shift() ?? jsonResponse(500, {}))
    }
    renderApp(fetchFn)
    await screen.findByTestId("home")
    expect(seenAt[0]).not.toContain(CODE)
    expect(seenAt).toContain(JSON.stringify({ code: CODE }))
    expect(window.location.pathname).toBe("/")
    expect(window.location.hash).toBe("")
  })

  it("a device that already has a token ignores a link", async () => {
    saveToken(window.localStorage, "first-device-token")
    window.history.replaceState(null, "", `/link#${CODE}`)
    const fetchFn = fakeFetch(jsonResponse(200, ME))
    renderApp(fetchFn)
    await screen.findByTestId("home")
    // Home also loads "Your games" (D92); what matters is that no /api/devices call is made.
    const paths = fetchFn.requests.map((request) => new URL(request.url).pathname)
    expect(paths).toEqual(["/api/me", "/api/games"])
    expect(readToken(window.localStorage)).toBe("first-device-token")
    expect(window.location.hash).toBe("")
  })

  it("a wrong code shows the invalid line", async () => {
    window.history.replaceState(null, "", "/link#ZZZZZZZZ")
    renderApp(fakeFetch(jsonResponse(400, { code: "invalid_code" })))
    await screen.findByTestId("identity")
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toBe(ERROR_TEXT.invalid_code)
    })
    expect(readToken(window.localStorage)).toBeNull()
  })
})
