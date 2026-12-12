import { act, render, screen } from "@testing-library/react"
import type { Pair } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import { App } from "../src/app"
import { PROFILE } from "../src/content/profile"
import { readToken, saveToken } from "../src/device-token"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { scoreOf } from "./score-fixtures"

const PAIR: Pair = { partnerId: "b", hasNote: false }
const ME = { id: "a", name: "Player A", avatar: "cat", pair: null }

async function comeBack(): Promise<void> {
  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"))
    await Promise.resolve()
  })
}

describe("D175 an app already open", () => {
  it("learns it is in a pair when the page comes back into view", async () => {
    window.history.replaceState(null, "", "/me")
    saveToken(window.localStorage, "good-token")
    // The profile's second request is the score.
    const fetchFn = fakeFetch(
      jsonResponse(200, ME),
      jsonResponse(200, scoreOf()),
      jsonResponse(200, { ...ME, pair: { ...PAIR, hasNote: true } })
    )
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    await screen.findByTestId("profile")
    expect(screen.queryByText(PROFILE.note)).toBeNull()
    await comeBack()
    expect(await screen.findByText(PROFILE.note)).not.toBeNull()
  })

  it("stays signed in as before when that read fails", async () => {
    window.history.replaceState(null, "", "/me")
    saveToken(window.localStorage, "good-token")
    const fetchFn = fakeFetch(
      jsonResponse(200, ME),
      jsonResponse(200, scoreOf()),
      new TypeError("offline")
    )
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    await screen.findByTestId("profile")
    await comeBack()
    expect(screen.queryByTestId("profile")).not.toBeNull()
    expect(readToken(window.localStorage)).toBe("good-token")
  })
})
