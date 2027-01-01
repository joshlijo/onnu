import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { allScenes, loadPlace } from "../src/places/load-place"
import { PLACE_IDS } from "../src/places/place-ids"
import type { SceneShape } from "../src/places/scene-shape"
import { TIME_BANDS } from "../src/places/time-band"

const SHAPES: readonly SceneShape[] = ["wide", "tall"]

describe("D123 D125 every ported scene has a mover and no words", () => {
  it("has four bands for every place", () => {
    const scenes = allScenes()
    for (const id of PLACE_IDS) {
      expect(
        scenes.filter(({ place }) => place === id),
        id
      ).toHaveLength(TIME_BANDS.length)
    }
  })

  // One test a place: all of them in one passed the 5 second limit on a busy CI runner.
  it.each(PLACE_IDS)("%s draws a mover and no text, wide and tall", async (place) => {
    const bands = await loadPlace(place)
    for (const band of TIME_BANDS) {
      const Art = bands[band]
      for (const shape of SHAPES) {
        const { container, unmount } = render(<Art shape={shape} />)
        const label = `${place} ${band} ${shape}`
        expect(container.querySelector('[data-testid="scene-frame"]'), label).not.toBeNull()
        expect(container.querySelectorAll("[data-mover]").length, label).toBeGreaterThan(0)
        expect(container.querySelector("text"), label).toBeNull()
        unmount()
      }
    }
  })

  it("sends the bar's waiter across the room with a tray, every band, wide and tall", async () => {
    const bar = await loadPlace("bar")
    for (const band of TIME_BANDS) {
      const Art = bar[band]
      for (const shape of SHAPES) {
        const { container, unmount } = render(<Art shape={shape} />)
        const waiter = container.querySelector('[data-mover="waiter"]')
        const walk = shape === "wide" ? "bar-walk" : "bar-walk-tall"
        expect(waiter?.classList.contains(walk), `${band} ${shape}`).toBe(true)
        unmount()
      }
    }
  })
})
