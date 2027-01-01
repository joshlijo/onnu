import { describe, expect, it } from "vitest"
import { createFrameTimes } from "../src/frame-times/frame-times"

const SCENE = { place: "bar", band: "night" } as const

describe("D297 frame times", () => {
  it("sums each kind of move up in whole milliseconds", () => {
    const times = createFrameTimes()
    times.add(SCENE, "draw", [16.6, 16.7, 16.7, 60.2])
    times.add(SCENE, "draw", [17.4])
    times.add(SCENE, "tap", [31])
    expect(times.take()).toEqual([
      {
        ...SCENE,
        rows: [
          { move: "draw", count: 5, fast: 17, median: 17, worst: 60, slow: 1 },
          { move: "tap", count: 1, fast: 31, median: 31, worst: 31, slow: 1 },
        ],
      },
    ])
  })

  it("keeps one report for each place and time of day", () => {
    const times = createFrameTimes()
    times.add(SCENE, "play", [17])
    times.add({ place: "bar", band: "evening" }, "play", [17])
    expect(times.take().map((report) => report.band)).toEqual(["night", "evening"])
  })

  it("starts afresh once taken, and has nothing to say when nothing moved", () => {
    const times = createFrameTimes()
    times.add(SCENE, "play", [17])
    times.add(SCENE, "draw", [])
    expect(times.take()[0]?.rows).toHaveLength(1)
    expect(times.take()).toEqual([])
  })
})
