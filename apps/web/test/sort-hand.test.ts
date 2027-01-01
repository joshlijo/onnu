import type { Card } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { sortHand } from "../src/table/sort-hand"

const ids = (cards: Card[]) => cards.map((card) => card.id)

describe("D56 sortHand", () => {
  it("sorts by colour, then number, then power kind, with wilds last", () => {
    const hand: Card[] = [
      { id: "addi", kind: "addi-venuma" },
      { id: "blue-3", kind: "number", colour: "blue", value: 3 },
      { id: "kovam", kind: "kovam" },
      { id: "neraiya", kind: "neraiya" },
      { id: "red-9", kind: "number", colour: "red", value: 9 },
      { id: "yellow-konjo", kind: "konjo", colour: "yellow" },
      { id: "red-poda", kind: "poda", colour: "red" },
      { id: "rainbow", kind: "rainbow-da" },
      { id: "green-0", kind: "number", colour: "green", value: 0 },
      { id: "red-thirumbu", kind: "thirumbu", colour: "red" },
      { id: "red-0", kind: "number", colour: "red", value: 0 },
      { id: "red-konjo", kind: "konjo", colour: "red" },
    ]
    expect(ids(sortHand(hand))).toEqual([
      "red-0",
      "red-9",
      "red-poda",
      "red-thirumbu",
      "red-konjo",
      "yellow-konjo",
      "green-0",
      "blue-3",
      "rainbow",
      "neraiya",
      "addi",
      "kovam",
    ])
  })

  it("puts Unmaiya? after Addi venuma among the wilds", () => {
    const hand: Card[] = [
      { id: "unmaiya", kind: "unmaiya" },
      { id: "addi", kind: "addi-venuma" },
      { id: "red-0", kind: "number", colour: "red", value: 0 },
    ]
    expect(ids(sortHand(hand))).toEqual(["red-0", "addi", "unmaiya"])
  })

  it("puts the swap card after Unmaiya? among the wilds (D269)", () => {
    const hand: Card[] = [
      { id: "kovam", kind: "kovam" },
      { id: "swap", kind: "swap" },
      { id: "unmaiya", kind: "unmaiya" },
    ]
    expect(ids(sortHand(hand))).toEqual(["unmaiya", "swap", "kovam"])
  })

  it("keeps two equal cards in their input order", () => {
    const hand: Card[] = [
      { id: "red-5-2", kind: "number", colour: "red", value: 5 },
      { id: "neraiya-1", kind: "neraiya" },
      { id: "red-5-1", kind: "number", colour: "red", value: 5 },
      { id: "neraiya-0", kind: "neraiya" },
    ]
    expect(ids(sortHand(hand))).toEqual(["red-5-2", "red-5-1", "neraiya-1", "neraiya-0"])
  })

  it("does not change the hand it is given", () => {
    const hand: Card[] = [
      { id: "neraiya-1", kind: "neraiya" },
      { id: "red-5-1", kind: "number", colour: "red", value: 5 },
    ]
    sortHand(hand)
    expect(ids(hand)).toEqual(["neraiya-1", "red-5-1"])
  })
})
