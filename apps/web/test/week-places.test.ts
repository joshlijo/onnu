import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { BAND_NAMES, WEEK_PLACE_NAMES } from "../src/content/words"
import { placeForDay } from "../src/places/place-for-day"
import { PLACE_IDS } from "../src/places/place-ids"
import { TIME_BANDS, timeBand } from "../src/places/time-band"
import { SCENE_CHECK_MS, useSceneClock } from "../src/places/use-scene-clock"

describe("D122 time bands", () => {
  it.each([
    [4, "night"],
    [5, "morning"],
    [9, "morning"],
    [10, "day"],
    [15, "day"],
    [16, "evening"],
    [20, "evening"],
    [21, "night"],
    [23, "night"],
    [0, "night"],
  ] as const)("hour %i is %s", (hour, expected) => {
    expect(timeBand(hour)).toBe(expected)
  })
})

describe("D121 one place per weekday", () => {
  it.each([
    [7, "metro"],
    [8, "big-temple"],
    [9, "tea-hills"],
    [10, "filter-coffee"],
    [11, "procession"],
    [12, "bar"],
    [13, "beach"],
  ] as const)("December %i 2026 at noon is %s", (day, expected) => {
    expect(placeForDay(new Date(2026, 11, day, 12, 0))).toBe(expected)
  })

  it("keeps Saturday's place until 05:00 on Sunday", () => {
    expect(placeForDay(new Date(2026, 11, 13, 4, 59))).toBe("bar")
    expect(placeForDay(new Date(2026, 11, 13, 5, 0))).toBe("beach")
  })

  it("keeps Sunday's place through Sunday night into Monday", () => {
    expect(placeForDay(new Date(2026, 11, 14, 4, 59))).toBe("beach")
  })
})

describe("place and band labels live in words.ts", () => {
  it("names every place", () => {
    expect(Object.keys(WEEK_PLACE_NAMES).sort()).toEqual([...PLACE_IDS].sort())
  })

  it("names every band", () => {
    expect(Object.keys(BAND_NAMES).sort()).toEqual([...TIME_BANDS].sort())
  })
})

describe("D121 D122 the clock crossing 05:00 while a table is open", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("turns the bar's night into the beach's morning without a reload", () => {
    let clock = new Date(2026, 11, 13, 4, 59)
    const now = (): Date => clock
    const { result } = renderHook(() => useSceneClock(now))
    expect(result.current).toEqual({ place: "bar", band: "night" })
    clock = new Date(2026, 11, 13, 5, 0)
    act(() => {
      vi.advanceTimersByTime(SCENE_CHECK_MS)
    })
    expect(result.current).toEqual({ place: "beach", band: "morning" })
  })

  it("keeps the same object while neither place nor band changes", () => {
    let clock = new Date(2026, 11, 10, 18, 0)
    const now = (): Date => clock
    const { result } = renderHook(() => useSceneClock(now))
    const first = result.current
    clock = new Date(2026, 11, 10, 18, 1)
    act(() => {
      vi.advanceTimersByTime(SCENE_CHECK_MS)
    })
    expect(result.current).toBe(first)
  })

  it("still turns when the table re-renders often with a new clock function each time", () => {
    let clock = new Date(2026, 11, 10, 15, 59)
    const { result, rerender } = renderHook(() => useSceneClock(() => clock))
    expect(result.current.band).toBe("day")
    clock = new Date(2026, 11, 10, 16, 0)
    for (let step = 0; step < 4; step++) {
      act(() => {
        vi.advanceTimersByTime(SCENE_CHECK_MS / 2)
      })
      rerender()
    }
    expect(result.current.band).toBe("evening")
  })

  it("turns at once when the page shows again after a sleep, without waiting for the minute", () => {
    let clock = new Date(2026, 11, 10, 15, 59)
    const { result } = renderHook(() => useSceneClock(() => clock))
    expect(result.current.band).toBe("day")
    clock = new Date(2026, 11, 10, 16, 30)
    act(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: false })
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(result.current.band).toBe("evening")
  })
})
