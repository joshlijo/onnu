import type { GameEvent } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import { eventText, statusChips } from "../src/table/event-text"
import { WORDS } from "../src/content/words"
import { playerView } from "./frames"

const NAMES: Record<string, string> = { a: "Player A", b: "Player B", c: "Player C" }
const nameOf = (id: string) => NAMES[id] ?? "Player"

function text(event: GameEvent, viewer: string | null = "a"): string {
  return eventText(event, viewer, nameOf)
}

describe("D61 last move", () => {
  it("says who played which card, and the colour chosen for a wild", () => {
    const red5 = { id: "red-5-1", kind: "number", colour: "red", value: 5 } as const
    expect(text({ kind: "played", by: "b", card: red5, colour: null, called: false })).toBe(
      "Player B played Red 5"
    )
    const wild = { id: "neraiya-1", kind: "neraiya" } as const
    expect(text({ kind: "played", by: "b", card: wild, colour: "blue", called: false })).toBe(
      "Player B played Neraiya and picked Blue"
    )
  })

  it("D118 says when the last card was called with the play", () => {
    const red5 = { id: "red-5-1", kind: "number", colour: "red", value: 5 } as const
    const call = WORDS.callLastCard
    expect(text({ kind: "played", by: "b", card: red5, colour: null, called: true })).toBe(
      `Player B played Red 5 and called ${call}`
    )
    const wild = { id: "neraiya-1", kind: "neraiya" } as const
    expect(text({ kind: "played", by: "b", card: wild, colour: "blue", called: true })).toBe(
      `Player B played Neraiya and picked Blue and called ${call}`
    )
  })

  it("says You for the viewer", () => {
    expect(text({ kind: "took-stack", by: "a", count: 4 })).toBe("You took 4")
    expect(text({ kind: "dealt", firstPlayerId: "a" })).toBe("You go first")
    expect(text({ kind: "dealt", firstPlayerId: "b" })).toBe("Player B goes first")
  })

  it("counts draws in plain words", () => {
    expect(text({ kind: "drew", by: "b", count: 1 })).toBe("Player B drew a card")
    expect(text({ kind: "drew", by: "b", count: 0 })).toBe("Player B drew nothing")
    expect(text({ kind: "drew", by: "b", count: 3 })).toBe("Player B drew 3 cards")
  })

  it("covers a pass, a call and a catch", () => {
    expect(text({ kind: "passed", by: "b" })).toBe("Player B passed")
    expect(text({ kind: "called-onnu", by: "b" })).toBe(`Player B called ${WORDS.callLastCard}`)
    expect(text({ kind: "caught", by: "b", target: "a", count: 4 })).toBe("Player B caught You: +4")
  })

  it("a spectator sees every name", () => {
    expect(text({ kind: "passed", by: "a" }, null)).toBe("Player A passed")
  })
})

describe("D61 status chips", () => {
  it("shows who Kovam limits to numbers", () => {
    expect(statusChips(playerView({ silenced: "b" }), "a", nameOf)).toEqual([
      "Player B: numbers only",
    ])
    expect(statusChips(playerView({ silenced: "a" }), "a", nameOf)).toEqual(["You: numbers only"])
  })

  it("shows a bounced stack", () => {
    const view = playerView({ stack: { count: 4, from: "b", bounced: true } })
    expect(statusChips(view, "a", nameOf)).toEqual(["Bounced back"])
  })

  it("shows nothing on a plain turn", () => {
    expect(statusChips(playerView(), "a", nameOf)).toEqual([])
  })
})
