import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Opponents } from "../src/table/opponents"
import { spectatorView } from "./frames"

const SEATS = ["a", "b", "c", "d"].map((id) => ({
  id,
  name: `Player ${id.toUpperCase()}`,
  avatar: "cat",
  here: true,
}))
const PLAYERS = SEATS.map((seat) => ({ id: seat.id, cardCount: 7 }))

function names(direction: 1 | -1): string[] {
  render(
    <Opponents
      view={spectatorView({ players: PLAYERS, direction, turn: "a" })}
      seats={SEATS}
      me="c"
      crying={new Set()}
    />
  )
  return within(screen.getByTestId("opponents"))
    .getAllByRole("listitem")
    .map((item) => item.querySelector(".opponent-name")?.textContent ?? "")
}

describe("D252 the opponents row runs clockwise from the viewer", () => {
  it("reads next player first when play goes the usual way", () => {
    expect(names(1)).toEqual(["Player D", "Player A", "Player B"])
  })

  it("reads next player first when play has been reversed", () => {
    expect(names(-1)).toEqual(["Player B", "Player A", "Player D"])
  })
})

describe("D255 only two or more opponents get the slim phone chip", () => {
  const slim = (others: number): string | null => {
    const players = PLAYERS.slice(0, others + 1)
    render(
      <Opponents
        view={spectatorView({ players, direction: 1, turn: "a" })}
        seats={SEATS}
        me="a"
        crying={new Set()}
      />
    )
    return screen.getByTestId("opponents").getAttribute("data-slim")
  }

  it("keeps the full box for one opponent", () => {
    expect(slim(1)).toBe("false")
  })

  it("slims the chips for two or more", () => {
    expect(slim(2)).toBe("true")
  })
})
