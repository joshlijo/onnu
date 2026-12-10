import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { PROFILE } from "../src/content/profile"
import { HomeScreen } from "../src/screens/home-screen"

const ME = { id: "p1", name: "Player A", avatar: "cat", pair: null }

function renderHome(overrides: Partial<Parameters<typeof HomeScreen>[0]> = {}) {
  return render(
    <HomeScreen
      me={ME}
      newRoom={() => Promise.resolve({ ok: false, code: "try_again" })}
      onRoom={() => undefined}
      onUnknownToken={() => undefined}
      onProfile={() => undefined}
      games={<div data-testid="games" />}
      pings={<div data-testid="pings" />}
      {...overrides}
    />
  )
}

describe("D167 home", () => {
  it("shows today's place behind a sheet of pings, games and New game, in that order", () => {
    renderHome()
    expect(screen.getByTestId("place-scene")).not.toBeNull()
    const button = screen.getByTestId("new-room")
    expect(button.textContent).toBe(PROFILE.newGame)
    const parts = [screen.getByTestId("pings"), screen.getByTestId("games"), button]
    const order = [...screen.getByTestId("home").querySelectorAll("[data-testid]")].filter((node) =>
      parts.some((part) => part === node)
    )
    expect(order).toEqual(parts)
  })

  it("opens the profile from your avatar", () => {
    const onProfile = vi.fn()
    renderHome({ onProfile })
    fireEvent.click(screen.getByRole("button", { name: PROFILE.open("Player A") }))
    expect(onProfile).toHaveBeenCalledOnce()
  })

  it("no longer holds Link a device, which moved to the profile", () => {
    renderHome()
    expect(screen.queryByTestId("link-device-open")).toBeNull()
  })

  it("says why when a new game cannot be made", async () => {
    renderHome()
    fireEvent.click(screen.getByTestId("new-room"))
    expect(await screen.findByRole("alert")).not.toBeNull()
  })
})
