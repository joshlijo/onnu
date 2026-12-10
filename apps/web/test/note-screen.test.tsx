import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { App } from "../src/app"
import { PROFILE } from "../src/content/profile"
import { WELCOME } from "../src/content/welcome"
import { saveToken } from "../src/device-token"
import { fakeFetch, jsonResponse } from "./fake-fetch"

const PAIR = {
  partnerId: "a",
  partnerName: "Player A",
  youCall: "Pet A",
  theyCall: "Pet B",
  hasNote: true,
}
const ME = { id: "b", name: "Player B", avatar: "cat", pair: PAIR }

function visit(path: string, me: unknown) {
  window.history.replaceState(null, "", path)
  saveToken(window.localStorage, "good-token")
  render(<App fetchFn={fakeFetch(jsonResponse(200, me))} storage={window.localStorage} />)
}

const noteTile = () => screen.queryByRole("button", { name: new RegExp(PROFILE.note) })

describe("D178 the note again", () => {
  it("has the tile after the score for the one who opened the link", async () => {
    visit("/me", ME)
    const [, second] = within(await screen.findByTestId("tiles")).getAllByRole("button")
    expect(second).toBe(noteTile())
  })

  it("has no tile for the one who sent it", async () => {
    visit("/me", { ...ME, pair: { ...PAIR, hasNote: false } })
    await screen.findByTestId("profile")
    expect(noteTile()).toBeNull()
  })

  it("opens the letter with no envelope, and goes back to the profile", async () => {
    visit("/me", ME)
    await screen.findByTestId("profile")
    const tile = noteTile()
    if (tile === null) throw new Error("no tile")
    fireEvent.click(tile)
    expect(window.location.pathname).toBe("/me/note")
    expect(screen.queryByTestId("envelope")).toBeNull()
    expect(screen.getByTestId("letter").textContent).toContain(WELCOME.note[0])
    fireEvent.click(screen.getByRole("button", { name: PROFILE.back }))
    await waitFor(() => {
      expect(screen.queryByTestId("profile")).not.toBeNull()
    })
  })

  it("sends anyone without a note to the profile", async () => {
    visit("/me/note", { ...ME, pair: null })
    await screen.findByTestId("profile")
    expect(window.location.pathname).toBe("/me")
  })
})
