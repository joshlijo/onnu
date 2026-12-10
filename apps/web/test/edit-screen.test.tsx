import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { App } from "../src/app"
import { EDIT } from "../src/content/profile"
import { saveToken } from "../src/device-token"
import { NETWORK_TEXT } from "../src/room/error-text"
import { EditScreen } from "../src/screens/edit-screen"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { scoreOf } from "./score-fixtures"

const ME = { id: "a", name: "Player A", avatar: "cat", pair: null }
const EDITED = { id: "a", name: "New A", avatar: "fox", pair: null }

function renderEdit(overrides: Partial<Parameters<typeof EditScreen>[0]> = {}) {
  return render(
    <EditScreen
      me={ME}
      save={() => Promise.resolve({ ok: true, value: EDITED })}
      onSaved={() => undefined}
      onBack={() => undefined}
      onUnknownToken={() => undefined}
      {...overrides}
    />
  )
}

function nameField(): HTMLInputElement {
  const field = screen.getByLabelText(EDIT.name)
  if (!(field instanceof HTMLInputElement)) throw new Error("not an input")
  return field
}

const saveButton = () => screen.getByTestId("save-me")

describe("D174 edit screen", () => {
  it("opens filled with your name and avatar", () => {
    renderEdit()
    expect(nameField().value).toBe("Player A")
    expect(screen.getByRole("radio", { name: "cat", checked: true })).not.toBeNull()
  })

  it("saves the trimmed name and the avatar, then hands back the new you", async () => {
    const save = vi.fn(() => Promise.resolve({ ok: true as const, value: EDITED }))
    const onSaved = vi.fn()
    renderEdit({ save, onSaved })
    fireEvent.change(nameField(), { target: { value: "  New A " } })
    fireEvent.click(screen.getByRole("radio", { name: "fox" }))
    fireEvent.click(saveButton())
    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(EDITED)
    })
    expect(save).toHaveBeenCalledWith({ name: "New A", avatar: "fox", petName: null })
  })

  it("cannot save a blank name", () => {
    renderEdit()
    fireEvent.change(nameField(), { target: { value: "   " } })
    expect(saveButton().hasAttribute("disabled")).toBe(true)
  })

  it("sends once however often Save is tapped", () => {
    const save = vi.fn(() => new Promise<never>(() => undefined))
    renderEdit({ save })
    fireEvent.click(saveButton())
    fireEvent.click(saveButton())
    expect(save).toHaveBeenCalledOnce()
  })

  it("shows why a save failed and keeps what you typed", async () => {
    renderEdit({ save: () => Promise.resolve({ ok: false, code: "network" }) })
    fireEvent.change(nameField(), { target: { value: "New A" } })
    fireEvent.click(saveButton())
    expect((await screen.findByRole("alert")).textContent).toBe(NETWORK_TEXT)
    expect(nameField().value).toBe("New A")
  })

  it("reports a device the server no longer knows", async () => {
    const onUnknownToken = vi.fn()
    renderEdit({
      save: () => Promise.resolve({ ok: false, code: "unknown_token" }),
      onUnknownToken,
    })
    fireEvent.click(saveButton())
    await waitFor(() => {
      expect(onUnknownToken).toHaveBeenCalledOnce()
    })
  })
})

describe("D174 editing in the app", () => {
  it("goes from the profile to Edit and back with the new name", async () => {
    window.history.replaceState(null, "", "/me")
    saveToken(window.localStorage, "good-token")
    // The profile asks for the score too, before Save does anything.
    const fetchFn = fakeFetch(
      jsonResponse(200, ME),
      jsonResponse(200, scoreOf()),
      jsonResponse(200, EDITED)
    )
    render(<App fetchFn={fetchFn} storage={window.localStorage} />)
    fireEvent.click(await screen.findByTestId("edit-me"))
    expect(window.location.pathname).toBe("/me/edit")
    fireEvent.change(nameField(), { target: { value: "New A" } })
    fireEvent.click(saveButton())
    expect(await screen.findByRole("heading", { name: "New A" })).not.toBeNull()
    expect(fetchFn.requests[2]?.method).toBe("PUT")
  })
})

describe("D175 the pet name on Edit", () => {
  const pair = {
    partnerId: "b",
    partnerName: "Player B",
    youCall: "Pet B",
    theyCall: "Pet A",
    hasNote: false,
  }
  const petField = () => screen.getByLabelText(EDIT.petName("Player B"))

  it("is asked for only in a pair", () => {
    renderEdit()
    expect(screen.queryByLabelText(EDIT.petName("Player B"))).toBeNull()
  })

  it("opens filled and saves what you type", async () => {
    const save = vi.fn(() => Promise.resolve({ ok: true as const, value: EDITED }))
    renderEdit({ me: { ...ME, pair }, save })
    expect(petField()).toHaveProperty("value", "Pet B")
    fireEvent.change(petField(), { target: { value: " New Pet " } })
    fireEvent.click(saveButton())
    await waitFor(() => {
      expect(save).toHaveBeenCalledWith({ name: "Player A", avatar: "cat", petName: "New Pet" })
    })
  })

  it("cannot be saved blank", () => {
    renderEdit({ me: { ...ME, pair } })
    fireEvent.change(petField(), { target: { value: " " } })
    expect(saveButton().hasAttribute("disabled")).toBe(true)
  })
})
