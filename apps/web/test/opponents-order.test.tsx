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
