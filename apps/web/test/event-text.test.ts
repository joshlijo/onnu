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
    expect(text({ kind: "took-stack", by: "a", count: 4 })).toBe("You picked up 4 cards")
    expect(text({ kind: "dealt", firstPlayerId: "a" })).toBe("You go first")
    expect(text({ kind: "dealt", firstPlayerId: "b" })).toBe("Player B goes first")
  })

  it("D197 says who took their forced cards", () => {
    expect(text({ kind: "took", by: "b", reason: "kovam", count: 1 })).toBe(
      "Player B picked up 1 card"
    )
    expect(text({ kind: "took", by: "b", reason: "konjo", count: 0 })).toBe(
      "Player B picked up nothing"
    )
  })

  it("counts draws in plain words", () => {
    expect(text({ kind: "drew", by: "b", count: 1 })).toBe("Player B drew a card")
    expect(text({ kind: "drew", by: "b", count: 0 })).toBe("Player B drew nothing")
    expect(text({ kind: "drew", by: "b", count: 3 })).toBe("Player B drew 3 cards")
  })

  it("covers a pass, a call and a catch", () => {
    expect(text({ kind: "passed", by: "b" })).toBe("Player B passed")
    expect(text({ kind: "called-onnu", by: "b" })).toBe(`Player B called ${WORDS.callLastCard}`)
    expect(text({ kind: "caught", by: "b", target: "a", count: 4 })).toBe("Player B caught you: +4")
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

describe("D155 D156 the challenge line", () => {
  const unmaiya = { id: "unmaiya-1", kind: "unmaiya" } as const
  const challenged = (bluff: boolean): GameEvent => ({
    kind: "challenged",
    by: "b",
    target: "c",
    bluff,
    card: unmaiya,
    colour: "green",
    count: bluff ? 4 : 8,
    called: false,
  })

  it("ends a caught bluff with the bluff word", () => {
    expect(text(challenged(true))).toBe(
      `Player B played ${WORDS.unmaiyaName} and picked Green: ${WORDS.unmaiyaBluff}`
    )
  })

  it("ends an honest Neraiya with the honest word", () => {
    expect(text(challenged(false))).toBe(
      `Player B played ${WORDS.unmaiyaName} and picked Green: ${WORDS.unmaiyaHonest}`
    )
  })

  it("adds the called word when the caught bluff carried a call", () => {
    const event = { ...challenged(true), called: true }
    expect(text(event)).toBe(
      `Player B played ${WORDS.unmaiyaName} and picked Green and called ${WORDS.callLastCard}: ${WORDS.unmaiyaBluff}`
    )
  })

  it("says You for the viewer and never names a hand", () => {
    expect(text(challenged(true), "b")).toBe(
      `You played ${WORDS.unmaiyaName} and picked Green: ${WORDS.unmaiyaBluff}`
    )
  })
})

describe("D274 the swap line", () => {
  const swapped = (called: boolean): GameEvent => ({
    kind: "swapped",
    by: "b",
    target: "c",
    card: { id: "swap-1", kind: "swap" },
    colour: "green",
    byCount: 1,
    targetCount: 2,
    called,
  })

  it("says who swapped with whom and the colour, from each side", () => {
    expect(text(swapped(false), "b")).toBe("You swapped with Player C and picked Green")
    expect(text(swapped(false), "c")).toBe("Player B swapped with you and picked Green")
    expect(text(swapped(false), "a")).toBe("Player B swapped with Player C and picked Green")
    expect(text(swapped(false), null)).toBe("Player B swapped with Player C and picked Green")
  })

  it("says when the swap was called", () => {
    expect(text(swapped(true), "a")).toBe(
      `Player B swapped with Player C and picked Green and called ${WORDS.callLastCard}`
    )
  })
})
