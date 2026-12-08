import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { loadPlace, portedScenes } from "../src/places/load-place"
import type { SceneShape } from "../src/places/scene-shape"
import { TIME_BANDS } from "../src/places/time-band"

const SHAPES: readonly SceneShape[] = ["wide", "tall"]

describe("D123 D125 every ported scene has a mover and no words", () => {
  it("draws a frame with at least one mover and no text, wide and tall", async () => {
    const scenes = await portedScenes()
    expect(scenes.filter(({ place }) => place === "filter-coffee")).toHaveLength(4)
    expect(scenes.filter(({ place }) => place === "bar")).toHaveLength(4)
    expect(scenes.filter(({ place }) => place === "beach")).toHaveLength(4)
    expect(scenes.filter(({ place }) => place === "metro")).toHaveLength(4)
    expect(scenes.filter(({ place }) => place === "big-temple")).toHaveLength(4)
    expect(scenes.filter(({ place }) => place === "tea-hills")).toHaveLength(4)
    expect(scenes.filter(({ place }) => place === "procession")).toHaveLength(4)
    for (const { place, band } of scenes) {
      const Art = (await loadPlace(place))[band]
      expect(Art, `${place} ${band}`).toBeDefined()
      if (Art === undefined) continue
      for (const shape of SHAPES) {
        const { container, unmount } = render(<Art shape={shape} />)
        const label = `${place} ${band} ${shape}`
        expect(container.querySelector("svg.scene-frame"), label).not.toBeNull()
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
      expect(Art, band).toBeDefined()
      if (Art === undefined) continue
      for (const shape of SHAPES) {
        const { container, unmount } = render(<Art shape={shape} />)
        const waiter = container.querySelector('[data-mover="waiter"]')
        expect(waiter?.getAttribute("class"), `${band} ${shape}`).toBe("bar-walk")
        unmount()
      }
    }
  })
})
