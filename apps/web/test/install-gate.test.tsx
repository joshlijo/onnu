import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { App } from "../src/app"
import { readInstallSkipped, saveToken } from "../src/device-token"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { fakePlatform } from "./fake-push"

const IPHONE_SAFARI = { ios: true, standalone: false, hasPushManager: false }

describe("D75 the iPhone steps gate", () => {
  it("D75 iOS with no token shows the steps before the name screen", () => {
    render(
      <App
        fetchFn={fakeFetch()}
        storage={window.localStorage}
        platform={fakePlatform(IPHONE_SAFARI)}
      />
    )
    expect(screen.queryByTestId("install-steps")).not.toBeNull()
    expect(screen.queryByTestId("identity")).toBeNull()
  })

  it("Play in Safari instead remembers the choice and shows the name screen", () => {
    const platform = fakePlatform(IPHONE_SAFARI)
    const { unmount } = render(
      <App fetchFn={fakeFetch()} storage={window.localStorage} platform={platform} />
    )
    fireEvent.click(screen.getByTestId("install-skip"))
    expect(screen.queryByTestId("identity")).not.toBeNull()
    expect(readInstallSkipped(window.localStorage)).toBe(true)
    unmount()
    render(<App fetchFn={fakeFetch()} storage={window.localStorage} platform={platform} />)
    expect(screen.queryByTestId("identity")).not.toBeNull()
  })

  it("a device with a token never sees the steps", async () => {
    saveToken(window.localStorage, "good-token")
    const fetchFn = fakeFetch(
      jsonResponse(200, { id: "a", name: "Player A", avatar: "cat", pair: null })
    )
    render(
      <App fetchFn={fetchFn} storage={window.localStorage} platform={fakePlatform(IPHONE_SAFARI)} />
    )
    await screen.findByTestId("home")
    expect(screen.queryByTestId("install-steps")).toBeNull()
  })

  it("the home-screen app goes straight to the name screen", () => {
    const platform = fakePlatform({ ...IPHONE_SAFARI, standalone: true })
    render(<App fetchFn={fakeFetch()} storage={window.localStorage} platform={platform} />)
    expect(screen.queryByTestId("identity")).not.toBeNull()
  })

  it("Android and desktop never see the steps", () => {
    render(<App fetchFn={fakeFetch()} storage={window.localStorage} platform={fakePlatform()} />)
    expect(screen.queryByTestId("install-steps")).toBeNull()
    expect(screen.queryByTestId("identity")).not.toBeNull()
  })
})
