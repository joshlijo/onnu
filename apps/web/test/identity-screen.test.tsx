import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { ApiResult } from "../src/api"
import type { PlayerCreated } from "@onnu/protocol"
import { errorText } from "../src/room/error-text"
import { IdentityScreen } from "../src/screens/identity-screen"

const created: ApiResult<PlayerCreated> = { ok: true, value: { playerId: "a", token: "t" } }

function renderScreen(answer: ApiResult<PlayerCreated> = created) {
  const calls: { name: string; avatar: string }[] = []
  const ready: { token: string; name: string }[] = []
  render(
    <IdentityScreen
      create={(name, avatar) => {
        calls.push({ name, avatar })
        return Promise.resolve(answer)
      }}
      onReady={(token, me) => ready.push({ token, name: me.name })}
    />
  )
  return { calls, ready }
}

function continueDisabled(): boolean {
  const button = screen.getByTestId("identity-continue")
  return button instanceof HTMLButtonElement && button.disabled
}

describe("D16 identity screen", () => {
  it("Continue is disabled until a name is typed", () => {
    renderScreen()
    const name = screen.getByRole("textbox")
    expect(continueDisabled()).toBe(true)
    fireEvent.change(name, { target: { value: "   " } })
    expect(continueDisabled()).toBe(true)
    fireEvent.change(name, { target: { value: "Player A" } })
    expect(continueDisabled()).toBe(false)
  })

  it("sends the trimmed name and the chosen avatar", async () => {
    const { calls, ready } = renderScreen()
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "  Player A " } })
    fireEvent.click(screen.getByRole("radio", { name: "dog" }))
    fireEvent.click(screen.getByTestId("identity-continue"))
    await waitFor(() => {
      expect(ready).toEqual([{ token: "t", name: "Player A" }])
    })
    expect(calls).toEqual([{ name: "Player A", avatar: "dog" }])
  })

  it("shows the server's invalid_name error", async () => {
    renderScreen({ ok: false, code: "invalid_name" })
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Player A" } })
    fireEvent.click(screen.getByTestId("identity-continue"))
    expect((await screen.findByRole("alert")).textContent).toBe(errorText("invalid_name"))
  })

  it("offers the eight D58 avatars", () => {
    renderScreen()
    expect(screen.getAllByRole("radio")).toHaveLength(8)
  })
})
