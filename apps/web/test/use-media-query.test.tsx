import { renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { REDUCE_MOTION_QUERY, useMediaQuery } from "../src/places/use-media-query"

describe("D125 the device's media settings", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("listens once however often the table re-renders", () => {
    const added = vi.fn()
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: added,
      removeEventListener: vi.fn(),
    }))
    const { rerender } = renderHook(() => useMediaQuery(REDUCE_MOTION_QUERY))
    rerender()
    rerender()
    rerender()
    expect(added).toHaveBeenCalledTimes(1)
  })
})
