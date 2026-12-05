import { describe, expect, it } from "vitest"
import {
  framesPerSecond,
  GATE_FPS,
  GATE_SHOWN_MS,
  MEASURE_MS,
  passesGate,
} from "../src/places/frame-rate"

describe("D128 the phone gate's frame rate", () => {
  it("counts the frames between the first and last stamp per second", () => {
    const stamps = Array.from({ length: 64 }, (_, i) => i * 16)
    expect(stamps.at(-1)).toBe(1008)
    expect(framesPerSecond(stamps)).toBe(62)
    expect(framesPerSecond([0, 1000])).toBe(1)
  })

  it("is 0 with fewer than two stamps", () => {
    expect(framesPerSecond([])).toBe(0)
    expect(framesPerSecond([0])).toBe(0)
  })

  it("keeps the gate's numbers: 50 fps, on screen in 2 s, measured over 10 s", () => {
    expect([GATE_FPS, GATE_SHOWN_MS, MEASURE_MS]).toEqual([50, 2000, 10_000])
  })

  it("passes at 50 fps or more, shown within 2000 ms, with the movers moving", () => {
    expect(passesGate({ shownMs: 2000, fps: 50, still: false })).toBe(true)
    expect(passesGate({ shownMs: 2001, fps: 60, still: false })).toBe(false)
    expect(passesGate({ shownMs: 900, fps: 49, still: false })).toBe(false)
    expect(passesGate({ shownMs: 900, fps: 60, still: true })).toBe(false)
  })
})
