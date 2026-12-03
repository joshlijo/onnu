import { fireEvent, render, screen, within } from "@testing-library/react"
import type { Card } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { fanSlots } from "../src/table/fan-slots"
import { Hand } from "../src/table/hand"

const RED_5: Card = { id: "red-5-1", kind: "number", colour: "red", value: 5 }
const BLUE_2: Card = { id: "blue-2-1", kind: "number", colour: "blue", value: 2 }
const GREEN_7: Card = { id: "green-7-1", kind: "number", colour: "green", value: 7 }

function buttons(): HTMLButtonElement[] {
  return within(screen.getByTestId("hand"))
    .getAllByRole("button")
    .filter((element) => element instanceof HTMLButtonElement)
}

describe("D56 hand", () => {
  it("cards not in playableCardIds are disabled and dimmed", () => {
    render(
      <Hand
        cards={[RED_5, BLUE_2]}
        playable={new Set([RED_5.id])}
        locked={false}
        onPlay={() => undefined}
      />
    )
    const [red, blue] = buttons()
    expect(red?.disabled).toBe(false)
    expect(red?.classList.contains("dimmed")).toBe(false)
    expect(blue?.disabled).toBe(true)
    expect(blue?.classList.contains("dimmed")).toBe(true)
  })

  it("a dimmed card is washed out but solid, so overlapping cards do not show through", () => {
    render(
      <Hand
        cards={[RED_5, BLUE_2]}
        playable={new Set([RED_5.id])}
        locked={false}
        onPlay={() => undefined}
      />
    )
    const [red, blue] = buttons()
    expect(blue?.querySelector("[data-testid='dim-wash']")).not.toBeNull()
    expect(red?.querySelector("[data-testid='dim-wash']")).toBeNull()
  })

  it("each card carries its slot", () => {
    render(
      <Hand
        cards={[RED_5, BLUE_2, GREEN_7]}
        playable={new Set([BLUE_2.id])}
        locked={false}
        onPlay={() => undefined}
      />
    )
    const expected = fanSlots([false, false, true]).map((slot) => slot.toFixed(4))
    expect(buttons().map((button) => button.style.getPropertyValue("--slot"))).toEqual(expected)
  })

  it("a second tap on a card sends nothing", () => {
    const played: string[] = []
    render(
      <Hand
        cards={[RED_5]}
        playable={new Set([RED_5.id])}
        locked={false}
        onPlay={(card) => played.push(card.id)}
      />
    )
    const [red] = buttons()
    if (red === undefined) throw new Error("no card")
    fireEvent.click(red)
    fireEvent.click(red)
    expect(played).toEqual([RED_5.id])
  })

  it("a locked hand plays nothing", () => {
    const played: string[] = []
    render(
      <Hand
        cards={[RED_5]}
        playable={new Set([RED_5.id])}
        locked
        onPlay={(card) => played.push(card.id)}
      />
    )
    const [red] = buttons()
    expect(red?.disabled).toBe(true)
    if (red !== undefined) fireEvent.click(red)
    expect(played).toEqual([])
  })

  it("shows the hand sorted", () => {
    render(
      <Hand cards={[BLUE_2, RED_5]} playable={new Set()} locked={false} onPlay={() => undefined} />
    )
    expect(buttons().map((button) => button.getAttribute("data-card-id"))).toEqual([
      RED_5.id,
      BLUE_2.id,
    ])
  })
})
