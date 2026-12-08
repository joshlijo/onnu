import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { loadPlace } from "../src/places/load-place"
import type { SceneShape } from "../src/places/scene-shape"
import type { TimeBand } from "../src/places/time-band"

// A32 Task 13, A35 D138-D144: the procession's four bands, each drawn wide and tall.

async function draw(band: TimeBand, shape: SceneShape) {
  const Art = (await loadPlace("procession"))[band]
  if (Art === undefined) throw new Error(`procession ${band} is not drawn`)
  return render(<Art shape={shape} />)
}

const count = (container: HTMLElement, selector: string): number =>
  container.querySelectorAll(selector).length

const SHAPES: readonly SceneShape[] = ["wide", "tall"]
const BANDS: readonly TimeBand[] = ["morning", "day", "evening", "night"]

describe("D123 D138 the procession's four bands", () => {
  for (const shape of SHAPES) {
    it.each(BANDS)(`%s has three elephants in a row, ${shape}`, async (band) => {
      const { container } = await draw(band, shape)
      expect(count(container, '[data-part="elephant"]'), band).toBe(3)
    })

    it.each(BANDS)(`%s twirls three umbrellas and waves three whisks, ${shape}`, async (band) => {
      const { container } = await draw(band, shape)
      expect(count(container, '[data-mover="umbrella"]'), band).toBe(3)
      expect(count(container, '[data-mover="whisk"]'), band).toBe(3)
    })

    it.each(BANDS)(`%s has drummers at the elephants' feet, ${shape}`, async (band) => {
      const { container } = await draw(band, shape)
      expect(count(container, '[data-part="drummer"]'), band).toBeGreaterThanOrEqual(6)
    })

    it(`torches flicker at night only, ${shape}`, async () => {
      const night = await draw("night", shape)
      expect(count(night.container, '[data-mover="torch"]'), "night").toBe(3)
      night.unmount()
      for (const band of ["morning", "day", "evening"] as const) {
        const other = await draw(band, shape)
        expect(count(other.container, '[data-mover="torch"]'), band).toBe(0)
        other.unmount()
      }
    })

    it(`the lamp tower is lit at evening and night only, ${shape}`, async () => {
      for (const [band, lit] of [
        ["morning", false],
        ["day", false],
        ["evening", true],
        ["night", true],
      ] as const) {
        const { container, unmount } = await draw(band, shape)
        expect(count(container, '[data-mover="lamp"]') > 0, `${shape} ${band}`).toBe(lit)
        unmount()
      }
    })

    it(`the sky moves: clouds by day, a shooting star and stars at night, ${shape}`, async () => {
      const day = await draw("day", shape)
      expect(count(day.container, '[data-mover="cloud"]'), "day").toBeGreaterThanOrEqual(1)
      expect(count(day.container, '[data-mover="shooting-star"]'), "day").toBe(0)
      day.unmount()
      const night = await draw("night", shape)
      expect(count(night.container, '[data-mover="shooting-star"]'), "night").toBe(1)
      expect(count(night.container, '[data-mover="star"]'), "night").toBeGreaterThan(5)
    })
  }

  it.each(BANDS)("%s tall is one flat svg, laid out for the phone", async (band) => {
    const { container } = await draw(band, "tall")
    expect(container.querySelectorAll("svg").length).toBe(1)
    expect(container.innerHTML).not.toContain("scale(0.24)")
  })
})
