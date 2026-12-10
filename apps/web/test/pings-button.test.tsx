import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { PINGS_BUTTON } from "../src/content/pings"
import { PingsButton } from "../src/ui/pings-button"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { fakePlatform, PUBLIC_KEY } from "./fake-push"

describe("D189 the word is notifications", () => {
  it("on the button, once on, and when blocked", () => {
    expect(PINGS_BUTTON).toEqual({
      turnOn: "Turn on notifications",
      on: "Notifications on",
      blocked: "Notifications are blocked in this browser's settings",
    })
  })
})

describe("D72 pings button", () => {
  it("shows turn on, then pings on after a tap", async () => {
    const fetchFn = fakeFetch(
      jsonResponse(200, { publicKey: PUBLIC_KEY }),
      new Response(null, { status: 204 })
    )
    render(
      <PingsButton
        token="t"
        platform={fakePlatform()}
        fetchFn={fetchFn}
        onInstall={() => undefined}
      />
    )
    const button = await screen.findByTestId("pings-button")
    expect(button.textContent).toBe(PINGS_BUTTON.turnOn)
    fireEvent.click(button)
    expect(await screen.findByText(PINGS_BUTTON.on)).not.toBeNull()
  })

  it("is hidden when unsupported", async () => {
    const platform = fakePlatform({ hasPushManager: false })
    const { container } = render(
      <PingsButton
        token="t"
        platform={platform}
        fetchFn={fakeFetch()}
        onInstall={() => undefined}
      />
    )
    await Promise.resolve()
    expect(screen.queryByTestId("pings-button")).toBeNull()
    expect(container.textContent).toBe("")
  })

  it("on iOS outside the app it opens the steps", async () => {
    let opened = 0
    const platform = fakePlatform({ ios: true, hasPushManager: false })
    render(
      <PingsButton
        token="t"
        platform={platform}
        fetchFn={fakeFetch()}
        onInstall={() => {
          opened++
        }}
      />
    )
    fireEvent.click(await screen.findByTestId("pings-button"))
    expect(opened).toBe(1)
    expect(platform.asked).toBe(0)
  })
})

describe("D169 pings strip", () => {
  it("offers to turn pings on, then disappears once they are on", async () => {
    const fetchFn = fakeFetch(
      jsonResponse(200, { publicKey: PUBLIC_KEY }),
      new Response(null, { status: 204 })
    )
    render(
      <PingsButton
        strip
        token="t"
        platform={fakePlatform()}
        fetchFn={fetchFn}
        onInstall={() => undefined}
      />
    )
    const button = await screen.findByTestId("pings-button")
    expect(button.textContent).toBe(PINGS_BUTTON.turnOn)
    expect(button.classList.contains("pings-strip")).toBe(true)
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.queryByTestId("pings-button")).toBeNull()
    })
  })

  it("shows the blocked line, not a dead button", async () => {
    render(
      <PingsButton
        strip
        token="t"
        platform={fakePlatform({ permission: () => "denied" })}
        fetchFn={fakeFetch()}
        onInstall={() => undefined}
      />
    )
    const line = await screen.findByText(PINGS_BUTTON.blocked)
    expect(line.classList.contains("pings-strip")).toBe(true)
    expect(screen.queryByRole("button")).toBeNull()
  })
})
