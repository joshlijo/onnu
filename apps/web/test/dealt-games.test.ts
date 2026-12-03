import { describe, expect, it } from "vitest"
import { hasDealt, markDealt } from "../src/table/dealt-games"

function memoryStorage(blocked = false): Storage {
  const items = new Map<string, string>()
  const guard = (): void => {
    if (blocked) throw new Error("storage is blocked")
  }
  return {
    get length() {
      return items.size
    },
    clear: () => {
      items.clear()
    },
    getItem: (key) => {
      guard()
      return items.get(key) ?? null
    },
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      guard()
      items.set(key, value)
    },
  }
}

const throwingStorage = memoryStorage(true)

describe("D102 dealt games", () => {
  it("a new game is not dealt, then is after markDealt", () => {
    const storage = memoryStorage()
    expect(hasDealt(storage, "room-1", 1)).toBe(false)
    markDealt(storage, "room-1", 1)
    expect(hasDealt(storage, "room-1", 1)).toBe(true)
  })

  it("game 2 is new after game 1", () => {
    const storage = memoryStorage()
    markDealt(storage, "room-1", 1)
    expect(hasDealt(storage, "room-1", 2)).toBe(false)
  })

  it("each room has its own memory", () => {
    const storage = memoryStorage()
    markDealt(storage, "room-1", 1)
    expect(hasDealt(storage, "room-2", 1)).toBe(false)
  })

  it("a throwing storage still deals", () => {
    expect(hasDealt(throwingStorage, "room-1", 1)).toBe(false)
    expect(() => {
      markDealt(throwingStorage, "room-1", 1)
    }).not.toThrow()
  })

  it("a null storage still deals", () => {
    expect(hasDealt(null, "room-1", 1)).toBe(false)
    expect(() => {
      markDealt(null, "room-1", 1)
    }).not.toThrow()
  })
})
