import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { CARD_LINES, PROFILE, RULES } from "../src/content/profile"
import { WORDS } from "../src/content/words"
import { CardAlbumScreen } from "../src/screens/card-album-screen"
import { HowToPlayScreen } from "../src/screens/how-to-play-screen"

describe("D172 card album", () => {
  it("shows all nine signature cards", () => {
    render(<CardAlbumScreen onBack={() => undefined} />)
    expect(screen.getAllByRole("img").map((card) => card.getAttribute("aria-label"))).toEqual([
      "Red Poda",
      "Blue Thirumbu",
      "Green Konjo",
      "Rainbow da",
      "Neraiya",
      "Addi venuma",
      "Kovam",
      "Unmaiya?",
      WORDS.swapName,
    ])
  })

  it("counts its cards on the profile", () => {
    render(<CardAlbumScreen onBack={() => undefined} />)
    expect(PROFILE.albumNote).toBe(`${String(screen.getAllByRole("img").length)} cards`)
  })

  it("says what each card does", () => {
    render(<CardAlbumScreen onBack={() => undefined} />)
    for (const line of Object.values(CARD_LINES)) expect(screen.getByText(line)).not.toBeNull()
  })

  it("goes back from the header", () => {
    const onBack = vi.fn()
    render(<CardAlbumScreen onBack={onBack} />)
    fireEvent.click(screen.getByTestId("back"))
    expect(onBack).toHaveBeenCalledOnce()
  })
})

describe("D173 how to play", () => {
  it("gives the five rules in order", () => {
    render(<HowToPlayScreen onBack={() => undefined} />)
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(
      RULES.map((rule) => rule.title)
    )
  })

  it("goes back from the header", () => {
    const onBack = vi.fn()
    render(<HowToPlayScreen onBack={onBack} />)
    fireEvent.click(screen.getByTestId("back"))
    expect(onBack).toHaveBeenCalledOnce()
  })
})

describe("D237 the title takes focus", () => {
  it("focuses the screen's title when it opens", () => {
    render(<HowToPlayScreen onBack={() => undefined} />)
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }))
  })
})
