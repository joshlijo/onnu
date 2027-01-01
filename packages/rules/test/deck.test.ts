import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES, type Card, type RoomRules } from "../src/cards"
import { CLASSIC_DECK_SIZE, COLOURS, FULL_DECK_SIZE } from "../src/constants"
import { buildDeck } from "../src/deck"
import { shuffle } from "../src/rng"
import { seededRng } from "./seeded-rng"

const NO_SIGNATURE: RoomRules = { ...DEFAULT_ROOM_RULES, signatureCards: false }

function countKind(deck: Card[], kind: Card["kind"]): number {
  return deck.filter((card) => card.kind === kind).length
}

describe("D3 deck", () => {
  it("has 124 cards with the signature cards", () => {
    expect(buildDeck(DEFAULT_ROOM_RULES)).toHaveLength(FULL_DECK_SIZE)
    expect(FULL_DECK_SIZE).toBe(124)
  })

  it("has 108 cards without the signature cards", () => {
    const deck = buildDeck(NO_SIGNATURE)
    expect(deck).toHaveLength(CLASSIC_DECK_SIZE)
    expect(CLASSIC_DECK_SIZE).toBe(108)
    expect(countKind(deck, "kovam")).toBe(0)
    expect(countKind(deck, "addi-venuma")).toBe(0)
    expect(countKind(deck, "unmaiya")).toBe(0)
  })

  it("has one 0 and two each of 1 to 9 per colour", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    for (const colour of COLOURS) {
      const numbers = deck.filter((card) => card.kind === "number" && card.colour === colour)
      expect(numbers).toHaveLength(19)
      for (let value = 0; value <= 9; value += 1) {
        const copies = numbers.filter((card) => card.kind === "number" && card.value === value)
        expect(copies).toHaveLength(value === 0 ? 1 : 2)
      }
    }
  })

  it("has two each of Poda, Thirumbu and Konjo per colour", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    for (const colour of COLOURS) {
      const ofColour = deck.filter((card) => "colour" in card && card.colour === colour)
      expect(countKind(ofColour, "poda")).toBe(2)
      expect(countKind(ofColour, "thirumbu")).toBe(2)
      expect(countKind(ofColour, "konjo")).toBe(2)
      expect(countKind(ofColour, "kovam")).toBe(0)
    }
  })

  it("has four each of Rainbow da, Neraiya and Addi venuma", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    expect(countKind(deck, "rainbow-da")).toBe(4)
    expect(countKind(deck, "neraiya")).toBe(4)
    expect(countKind(deck, "addi-venuma")).toBe(4)
  })

  it("has four wild Kovams with no colour (D203)", () => {
    const kovams = buildDeck(DEFAULT_ROOM_RULES).filter((card) => card.kind === "kovam")
    expect(kovams.map((card) => card.id)).toEqual(["kovam-1", "kovam-2", "kovam-3", "kovam-4"])
    expect(kovams.some((card) => "colour" in card)).toBe(false)
  })

  it("gives every card a unique id", () => {
    const ids = buildDeck(DEFAULT_ROOM_RULES).map((card) => card.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("names cards by colour, face and copy", () => {
    const ids = buildDeck(DEFAULT_ROOM_RULES).map((card) => card.id)
    for (const id of ["red-0-1", "red-5-2", "blue-konjo-2", "kovam-1", "neraiya-4"]) {
      expect(ids).toContain(id)
    }
    expect(ids).not.toContain("red-0-2")
  })
})

describe("D157 Unmaiya? in the deck", () => {
  it("holds four Unmaiya? again (D207)", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    expect(countKind(deck, "unmaiya")).toBe(4)
    const ids = deck.filter((card) => card.kind === "unmaiya").map((card) => card.id)
    expect(ids).toEqual(["unmaiya-1", "unmaiya-2", "unmaiya-3", "unmaiya-4"])
  })

  it("drops Unmaiya? with the other signature cards when signatureCards is off", () => {
    expect(countKind(buildDeck(NO_SIGNATURE), "unmaiya")).toBe(0)
  })
})

describe("D259 count and switch", () => {
  it("holds 124 cards with four swap cards", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    expect(deck).toHaveLength(124)
    const ids = deck.filter((card) => card.kind === "swap").map((card) => card.id)
    expect(ids).toEqual(["swap-1", "swap-2", "swap-3", "swap-4"])
  })

  it("drops the swap cards with the signature switch off", () => {
    const deck = buildDeck(NO_SIGNATURE)
    expect(deck).toHaveLength(108)
    expect(countKind(deck, "swap")).toBe(0)
  })
})

describe("shuffle", () => {
  it("returns a permutation and leaves the input untouched", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    const before = deck.map((card) => card.id)
    const shuffled = shuffle(deck, seededRng(7))
    expect(deck.map((card) => card.id)).toEqual(before)
    expect(shuffled).not.toBe(deck)
    expect(shuffled.map((card) => card.id).sort()).toEqual([...before].sort())
    expect(shuffled.map((card) => card.id)).not.toEqual(before)
  })

  it("is repeatable with the same seed", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    const first = shuffle(deck, seededRng(42)).map((card) => card.id)
    const second = shuffle(deck, seededRng(42)).map((card) => card.id)
    expect(first).toEqual(second)
  })

  it("gives a different order for a different seed", () => {
    const deck = buildDeck(DEFAULT_ROOM_RULES)
    const first = shuffle(deck, seededRng(42)).map((card) => card.id)
    const second = shuffle(deck, seededRng(43)).map((card) => card.id)
    expect(first).not.toEqual(second)
  })
})
