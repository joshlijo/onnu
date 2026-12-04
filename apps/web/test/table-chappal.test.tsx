import { render, screen } from "@testing-library/react"
import type { Card } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { beforeEach, describe, expect, it } from "vitest"
import { WORDS } from "../src/content/words"
import { playerView, stateFrame } from "./frames"
import { alreadyDealt } from "./dealt"
import { myHand, tableOf as table } from "./table-fixtures"

beforeEach(() => {
  alreadyDealt()
})

describe("D103 the chappal marks the turn", () => {
  it("the chappal sits by the player whose turn it is", () => {
    render(table(stateFrame(1, playerView({ ...myHand, turn: "b" }))))
    const marker = screen.getByTestId("turn-marker")
    expect(marker.getAttribute("data-at")).toBe("seat:b")
    expect(marker.getAttribute("aria-label")).toBe("Their turn")
  })

  it("on my turn it sits by my hand", () => {
    render(table(stateFrame(1, playerView({ ...myHand, turn: "a" }))))
    const marker = screen.getByTestId("turn-marker")
    expect(marker.getAttribute("data-at")).toBe("hand")
    expect(marker.getAttribute("aria-label")).toBe(WORDS.yourTurn)
    expect(screen.queryByTestId("my-turn")).not.toBeNull()
  })

  it("an Addi venuma play spins it", () => {
    const addi: Card = { id: "addi-venuma-1", kind: "addi-venuma" }
    const live: StateFrame = {
      ...stateFrame(2, playerView({ ...myHand, turn: "b" })),
      event: { kind: "played", by: "c", card: addi, colour: "red", called: false },
    }
    const { rerender } = render(table(stateFrame(1, playerView({ ...myHand, turn: "c" }))))
    expect(screen.getByTestId("turn-marker").getAttribute("data-spin")).toBe("false")
    rerender(table(live))
    expect(screen.getByTestId("turn-marker").getAttribute("data-spin")).toBe("true")
  })

  it("a finished game has no marker", () => {
    render(table(stateFrame(1, playerView({ ...myHand, turn: "b", status: "finished" }))))
    expect(screen.queryByTestId("turn-marker")).toBeNull()
  })
})
