import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  DAWN_START_HOUR,
  DAY_START_HOUR,
  GOLDEN_START_HOUR,
  NIGHT_START_HOUR,
  timeOfDay,
} from "../src/scene/time-of-day"
import { TIME_CHECK_MS, useTimeOfDay } from "../src/scene/use-time-of-day"

describe("D106 time of day", () => {
  it("names the four start hours", () => {
    expect([DAWN_START_HOUR, DAY_START_HOUR, GOLDEN_START_HOUR, NIGHT_START_HOUR]).toEqual([
      6, 7, 17, 18,
    ])
  })

  it.each([
    [5, "night"],
    [6, "dawn"],
    [7, "day"],
    [16, "day"],
    [17, "golden"],
    [18, "night"],
    [23, "night"],
    [0, "night"],
  ] as const)("hour %i is %s", (hour, expected) => {
    expect(timeOfDay(hour)).toBe(expected)
  })
})

describe("D106 the clock crossing a boundary while the table is open", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each([
    [5, 6, "night", "dawn"],
    [16, 17, "day", "golden"],
    [17, 18, "golden", "night"],
  ] as const)("hour %i to %i turns %s into %s", (before, after, first, second) => {
    let hour: number = before
    const now = () => new Date(2026, 11, 4, hour, 0, 0)
    const { result } = renderHook(() => useTimeOfDay(now))
    expect(result.current).toBe(first)
    hour = after
    act(() => {
      vi.advanceTimersByTime(TIME_CHECK_MS)
    })
    expect(result.current).toBe(second)
  })
})
