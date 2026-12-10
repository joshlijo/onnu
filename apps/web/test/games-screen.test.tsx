import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { PROFILE } from "../src/content/profile"
import { GamesScreen } from "../src/screens/games-screen"

type Handlers = { onBack?: () => void; onRoom?: () => void }

function renderScreen({ onBack = () => undefined, onRoom = () => undefined }: Handlers = {}) {
  return render(
    <GamesScreen
      onBack={onBack}
      newRoom={() => Promise.resolve({ ok: true, value: { roomId: "room-new" } })}
      onRoom={onRoom}
      onUnknownToken={() => undefined}
      games={<div data-testid="games" />}
    />
  )
}

describe("D188 all games", () => {
  it("shows the list and New game", () => {
    renderScreen()
    expect(screen.getByTestId("games")).not.toBeNull()
    expect(screen.getByTestId("new-room").textContent).toBe(PROFILE.newGame)
  })

  it("starts a new game", async () => {
    const onRoom = vi.fn()
    renderScreen({ onRoom })
    fireEvent.click(screen.getByTestId("new-room"))
    await vi.waitFor(() => {
      expect(onRoom).toHaveBeenCalledWith("room-new")
    })
  })

  it("goes back from the header", () => {
    const onBack = vi.fn()
    renderScreen({ onBack })
    fireEvent.click(screen.getByTestId("back"))
    expect(onBack).toHaveBeenCalledOnce()
  })
})
