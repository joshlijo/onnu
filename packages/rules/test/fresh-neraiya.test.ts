import { describe, expect, it } from "vitest"
import type { Card } from "../src/cards"
import { neraiyaHeldLegalCard } from "../src/fresh-neraiya"

const RED_7: Card = { id: "red-7-1", kind: "number", colour: "red", value: 7 }
const BEFORE = { top: RED_7, activeColour: "red" } as const

const blue = (value: number): Card => ({
  id: `blue-${String(value)}-1`,
  kind: "number",
  colour: "blue",
  value,
})
const RED_2: Card = { id: "red-2-1", kind: "number", colour: "red", value: 2 }
const BLUE_7: Card = blue(7)
const BLUE_PODA: Card = { id: "blue-poda-1", kind: "poda", colour: "blue" }
const RAINBOW: Card = { id: "rainbow-da-1", kind: "rainbow-da" }
const ADDI: Card = { id: "addi-venuma-1", kind: "addi-venuma" }

describe("D152 what counts as a legal card", () => {
  it("is true when a coloured card matches the active colour", () => {
    expect(neraiyaHeldLegalCard(BEFORE, [RED_2])).toBe(true)
  })

  it("is true when a coloured card matches the number", () => {
    expect(neraiyaHeldLegalCard(BEFORE, [BLUE_7])).toBe(true)
  })

  it("is true when a power card matches the symbol of a power card underneath", () => {
    const redPoda: Card = { id: "red-poda-1", kind: "poda", colour: "red" }
    expect(neraiyaHeldLegalCard({ top: redPoda, activeColour: "red" }, [BLUE_PODA])).toBe(true)
  })

  it("is false when only wilds are left", () => {
    expect(neraiyaHeldLegalCard(BEFORE, [RAINBOW, ADDI])).toBe(false)
  })

  it("is false for an empty hand", () => {
    expect(neraiyaHeldLegalCard(BEFORE, [])).toBe(false)
  })

  it("is false when no coloured card matches", () => {
    expect(neraiyaHeldLegalCard(BEFORE, [blue(3), BLUE_PODA])).toBe(false)
  })

  it("judges by the active colour before the Neraiya, not a colour a wild chose", () => {
    const afterWild = { top: RAINBOW, activeColour: "blue" } as const
    expect(neraiyaHeldLegalCard(afterWild, [blue(3)])).toBe(true)
    expect(neraiyaHeldLegalCard(afterWild, [RED_2])).toBe(false)
  })
})
