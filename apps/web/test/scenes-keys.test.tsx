import { render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { loadPlace } from "../src/places/load-place"
import { PLACE_IDS } from "../src/places/place-ids"
import type { SceneShape } from "../src/places/scene-shape"
import { TIME_BANDS } from "../src/places/time-band"

const SHAPES: readonly SceneShape[] = ["wide", "tall"]

afterEach(() => {
  vi.restoreAllMocks()
})

describe("D122 every place's scenes", () => {
  it.each(PLACE_IDS)("%s gives each sibling its own key", async (place) => {
    const errors = vi.spyOn(console, "error")
    const bands = await loadPlace(place)
    for (const band of TIME_BANDS) {
      const Art = bands[band]
      for (const shape of SHAPES) render(<Art shape={shape} />)
    }
    expect(errors).not.toHaveBeenCalled()
  })
})
