import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { MEASURE_MS } from "../src/places/frame-rate"
import { useSceneTiming } from "../src/places/use-scene-timing"

const FRAME_MS = 16
const OPENED_MS = 1234

// Fake animation frames: the test says when each frame runs and at what time.
let waiting: FrameRequestCallback[] = []
function runFrame(now: number): void {
  const due = waiting
  waiting = []
  act(() => {
    for (const callback of due) callback(now)
  })
}

describe("D128 the check page's timing", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    waiting = []
  })

  it("stamps the frame after the scene appears, then counts frames for 10 seconds and stops", () => {
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      waiting.push(callback)
      return waiting.length
    })
    vi.stubGlobal("cancelAnimationFrame", () => undefined)
    vi.spyOn(performance, "now").mockReturnValue(OPENED_MS)
    let inDom = false
    const { result } = renderHook(() => useSceneTiming(() => inDom))

    runFrame(0)
    inDom = true
    runFrame(FRAME_MS)
    expect(result.current.shownMs).toBeNull()
    const shownAt = FRAME_MS * 2
    runFrame(shownAt)
    expect(result.current).toEqual({ shownMs: OPENED_MS, fps: null })

    let now = shownAt
    while (now - shownAt < MEASURE_MS) {
      now += FRAME_MS
      runFrame(now)
    }
    expect(result.current).toEqual({ shownMs: OPENED_MS, fps: 62 })
    expect(waiting).toHaveLength(0)
  })
})
