import { fireEvent, render } from "@testing-library/react"
import type { Card } from "@onnu/rules"
import { describe, expect, it, vi } from "vitest"
import { Hand } from "../src/table/hand"
import { read } from "./css-text"
import { handCard } from "./table-fixtures"

const RED_5: Card = { id: "red-5-1", kind: "number", colour: "red", value: 5 }
const RED_2: Card = { id: "red-2-1", kind: "number", colour: "red", value: 2 }
const NONE: ReadonlySet<string> = new Set()
const CARDS = [RED_5, RED_2]
const PLAYABLE = new Set([RED_5.id, RED_2.id])

function hand(locked: boolean, cards = CARDS, onLift = vi.fn()) {
  return (
    <Hand
      arriving={NONE}
      cards={cards}
      playable={PLAYABLE}
      locked={locked}
      onPlay={() => undefined}
      onLift={onLift}
    />
  )
}

const isLifted = (card: Card): boolean => handCard(card.id).classList.contains("lifted")

describe("D293 a tapped card lifts at once", () => {
  it("lifts only the card that was tapped", () => {
    render(hand(false))
    fireEvent.click(handCard(RED_5.id))
    expect(isLifted(RED_5)).toBe(true)
    expect(isLifted(RED_2)).toBe(false)
  })

  it("stays up while the table waits for the answer or a pop-up", () => {
    const { rerender } = render(hand(false))
    fireEvent.click(handCard(RED_5.id))
    rerender(hand(true))
    expect(isLifted(RED_5)).toBe(true)
  })

  it("lies down again when the play is refused or taken back", () => {
    const { rerender } = render(hand(false))
    fireEvent.click(handCard(RED_5.id))
    rerender(hand(true))
    rerender(hand(false))
    expect(isLifted(RED_5)).toBe(false)
  })

  it("lies down when a new hand arrives", () => {
    const { rerender } = render(hand(false))
    fireEvent.click(handCard(RED_5.id))
    rerender(hand(false, [...CARDS]))
    expect(isLifted(RED_5)).toBe(false)
  })

  it("says where the lifted card stands, so that it can fly from there (D294)", () => {
    const onLift = vi.fn()
    render(hand(false, CARDS, onLift))
    handCard(RED_5.id).getBoundingClientRect = () => new DOMRect(100, 500, 60, 90)
    fireEvent.click(handCard(RED_5.id))
    expect(onLift).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ cardId: RED_5.id, x: 130, y: 545 })
    )
  })

  it("reacts under the finger, before any code runs", () => {
    expect(read("src/table/hand.css")).toMatch(/\.hand-card\.raised:not\(:disabled\):active/)
    expect(read("src/styles/base.css")).toMatch(/\.button:not\(:disabled\):active\s*{[^}]*scale/)
  })
})
