import { describe, expect, it } from "vitest"
import { cloneState } from "../src/clone-state"
import { stateWith } from "./state-with"

function objectsIn(value: unknown, found: Set<object> = new Set()): Set<object> {
  if (typeof value === "object" && value !== null && !found.has(value)) {
    found.add(value)
    for (const child of Object.values(value)) objectsIn(child, found)
  }
  return found
}

describe("D29 state copies", () => {
  it("copies a state deeply, sharing no object with the original", () => {
    const state = stateWith({
      hands: { a: ["red-3-1"], b: ["green-1-1"] },
      top: "red-7-1",
      stack: { count: 2, from: "b", bounced: false },
      onnu: { playerId: "a", called: false },
    })
    const copy = cloneState(state)
    expect(copy).toEqual(state)
    const originals = objectsIn(state)
    for (const object of objectsIn(copy)) expect(originals.has(object)).toBe(false)
  })
})
