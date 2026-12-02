import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { CornerMenu } from "../src/ui/corner-menu"

function renderMenu(canEnd: boolean) {
  const ends: number[] = []
  render(<CornerMenu canEnd={canEnd} onEnd={() => ends.push(1)} />)
  return ends
}

function openMenu(): void {
  fireEvent.click(screen.getByRole("button", { name: WORDS.menu }))
}

describe("D86 the corner menu", () => {
  it("closed, it shows only the menu button", () => {
    renderMenu(true)
    expect(screen.getByRole("button", { name: WORDS.menu })).toBeTruthy()
    expect(screen.queryByRole("link", { name: WORDS.home })).toBeNull()
  })

  it("open, it shows Home linking to /", () => {
    renderMenu(false)
    openMenu()
    expect(screen.getByRole("link", { name: WORDS.home }).getAttribute("href")).toBe("/")
  })

  it("End game shows only when canEnd", () => {
    renderMenu(false)
    openMenu()
    expect(screen.queryByRole("button", { name: WORDS.endGame })).toBeNull()
  })

  it("End game shows when canEnd is true", () => {
    renderMenu(true)
    openMenu()
    expect(screen.getByRole("button", { name: WORDS.endGame })).toBeTruthy()
  })

  it("End game asks first, and Cancel sends nothing", () => {
    const ends = renderMenu(true)
    openMenu()
    fireEvent.click(screen.getByRole("button", { name: WORDS.endGame }))
    expect(screen.getByText(WORDS.endGameQuestion)).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: WORDS.cancel }))
    expect(screen.queryByText(WORDS.endGameQuestion)).toBeNull()
    expect(ends).toEqual([])
  })

  it("confirming calls onEnd once", () => {
    const ends = renderMenu(true)
    openMenu()
    fireEvent.click(screen.getByRole("button", { name: WORDS.endGame }))
    const dialog = screen.getByRole("dialog", { name: WORDS.endGameQuestion })
    fireEvent.click(within(dialog).getByRole("button", { name: WORDS.endGame }))
    expect(ends).toEqual([1])
    expect(screen.queryByText(WORDS.endGameQuestion)).toBeNull()
  })
})
