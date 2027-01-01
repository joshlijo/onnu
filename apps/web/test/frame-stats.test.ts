import { describe, expect, it } from "vitest"
import { frameStats, passes } from "../flight-check/frame-stats"

const frames = (count: number, ms: number): number[] => Array.from({ length: count }, () => ms)

describe("D284 the pass marks for a card in flight", () => {
  it("passes steady 60 frames a second", () => {
    const stats = frameStats(frames(20, 16.7))
    expect(stats).toEqual({ median: 16.7, over25Percent: 0, worst: 16.7 })
    expect(passes(stats)).toBe(true)
  })

  it("passes at exactly one slow frame in twenty, and fails at two", () => {
    expect(passes(frameStats([...frames(19, 16.7), 40]))).toBe(true)
    const two = frameStats([...frames(18, 16.7), 40, 40])
    expect(two.over25Percent).toBe(10)
    expect(passes(two)).toBe(false)
  })

  it("fails a steady 30 frames a second", () => {
    expect(passes(frameStats(frames(20, 33.3)))).toBe(false)
  })

  it("fails when nothing was measured", () => {
    expect(passes(frameStats([]))).toBe(false)
  })
})
