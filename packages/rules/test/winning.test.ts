import { describe, expect, it } from "vitest"
import { handOf, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const OTHERS = { b: ["green-1-1", "green-2-1"], c: ["yellow-1-1", "yellow-2-1"] }

describe("D10 winning", () => {
  it("wins when the last card is played", () => {
    const won = ok(
      play(stateWith({ hands: { a: ["red-1-1"], ...OTHERS }, top: "red-7-1" }), "a", "red-1-1")
    )
    expect(won.status).toBe("finished")
    expect(won.winner).toBe("a")
  })

  it("still makes the next player draw on a winning Konjo", () => {
    const state = stateWith({
      hands: { a: ["red-konjo-1"], ...OTHERS },
      top: "blue-konjo-1",
      stack: { count: 2, from: "c", bounced: false },
    })
    const won = ok(play(state, "a", "red-konjo-1"))
    expect(won.winner).toBe("a")
    expect(handOf(won, "b")).toHaveLength(OTHERS.b.length + 4)
    expect(won.stack).toBeNull()
  })

  it("still makes the next player draw 4 on a winning Neraiya", () => {
    const state = stateWith({ hands: { a: ["neraiya-1"], ...OTHERS }, top: "red-7-1" })
    const won = ok(play(state, "a", "neraiya-1", "blue"))
    expect(won.winner).toBe("a")
    expect(handOf(won, "b")).toHaveLength(OTHERS.b.length + 4)
    expect(won.stack).toBeNull()
  })

  it("still makes the next player draw 2 on a winning Konjo with stacking off", () => {
    const state = stateWith({
      hands: { a: ["red-konjo-1"], ...OTHERS },
      top: "red-7-1",
      rules: { stacking: false },
    })
    const won = ok(play(state, "a", "red-konjo-1"))
    expect(handOf(won, "b")).toHaveLength(OTHERS.b.length + 2)
  })

  it("still bounces the stack on a winning Addi venuma", () => {
    const state = stateWith({
      hands: { a: ["addi-venuma-1"], ...OTHERS },
      top: "red-konjo-1",
      stack: { count: 2, from: "c", bounced: false },
    })
    const won = ok(play(state, "a", "addi-venuma-1", "green"))
    expect(won.winner).toBe("a")
    expect(handOf(won, "c")).toHaveLength(OTHERS.c.length + 2)
    expect(handOf(won, "b")).toHaveLength(OTHERS.b.length)
    expect(won.stack).toBeNull()
  })

  it("still smacks on a winning Addi venuma", () => {
    const state = stateWith({ hands: { a: ["addi-venuma-1"], ...OTHERS }, top: "red-7-1" })
    const won = ok(play(state, "a", "addi-venuma-1", "green"))
    expect(won.winner).toBe("a")
    expect(handOf(won, "b")).toHaveLength(OTHERS.b.length + 1)
  })

  it("leaves no one silenced when a Kovam wins", () => {
    const state = stateWith({ hands: { a: ["kovam-1"], ...OTHERS }, top: "red-7-1" })
    const won = ok(play(state, "a", "kovam-1", "red"))
    expect(won.winner).toBe("a")
    expect(won.silenced).toBeNull()
    expect(won.drawnCardId).toBeNull()
  })

  it("opens no Onnu window when you win", () => {
    const won = ok(
      play(stateWith({ hands: { a: ["red-1-1"], ...OTHERS }, top: "red-7-1" }), "a", "red-1-1")
    )
    expect(won.onnu).toBeNull()
  })
})

describe("D208 a wild that wins asks no colour", () => {
  const OTHER_HAND = ["red-2-1", "red-3-1"]
  const LAST_WILDS = ["rainbow-da-1", "neraiya-1", "addi-venuma-1", "kovam-1", "unmaiya-1"]

  it.each(LAST_WILDS)("wins with %s and leaves the colour as it was", (id) => {
    const state = stateWith({ hands: { a: [id], b: OTHER_HAND }, top: "red-7-1" })
    const won = ok(play(state, "a", id))
    expect(won.winner).toBe("a")
    expect(won.activeColour).toBe("red")
  })

  it.each(LAST_WILDS)("still asks when %s is not the last card", (id) => {
    const state = stateWith({ hands: { a: [id, "red-1-1"], b: OTHER_HAND }, top: "red-7-1" })
    expect(play(state, "a", id)).toEqual({ ok: false, error: "colour_required" })
  })

  it("still asks when the last Unmaiya? answers a fresh Neraiya", () => {
    const state = stateWith({
      hands: { a: ["unmaiya-1"], b: OTHER_HAND },
      top: "neraiya-1",
      activeColour: "red",
      stack: { count: 4, from: "b", bounced: false },
      neraiyaBluff: true,
    })
    expect(play(state, "a", "unmaiya-1")).toEqual({ ok: false, error: "colour_required" })
  })
})
