import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { loadPlace } from "../src/places/load-place"
import type { SceneShape } from "../src/places/scene-shape"
import type { TimeBand } from "../src/places/time-band"

// A32 Task 12, A35 D138-D144: the Big Temple's four bands, each drawn wide and tall.

async function draw(band: TimeBand, shape: SceneShape) {
  const Art = (await loadPlace("big-temple"))[band]
  if (Art === undefined) throw new Error(`big-temple ${band} is not drawn`)
  return render(<Art shape={shape} />)
}

const movers = (container: HTMLElement): string[] =>
  Array.from(container.querySelectorAll("[data-mover]")).map(
    (el) => el.getAttribute("data-mover") ?? ""
  )

const SHAPES: readonly SceneShape[] = ["wide", "tall"]
const BANDS: readonly [TimeBand, readonly string[]][] = [
  ["morning", ["pilgrim", "cloud"]],
  ["day", ["pilgrim", "cloud"]],
  ["evening", ["pilgrim", "cloud", "lamp"]],
  ["night", ["pilgrim", "star", "lamp"]],
]

describe("D123 D138 the Big Temple's four bands", () => {
  for (const shape of SHAPES) {
    it.each(BANDS)(`%s keeps its movers, ${shape}`, async (band, expected) => {
      const { container } = await draw(band, shape)
      const found = movers(container)
      for (const name of expected) expect(found, `${band} ${name}`).toContain(name)
    })

    it.each(BANDS)(`%s has no pigeons and no flag, ${shape}`, async (band) => {
      const { container } = await draw(band, shape)
      const found = movers(container)
      expect(found).not.toContain("bird")
      expect(found).not.toContain("flag")
    })

    it.each(BANDS)(`%s walks pilgrims, two with flower baskets, ${shape}`, async (band) => {
      const { container } = await draw(band, shape)
      const walking = container.querySelectorAll('[data-mover="pilgrim"]').length
      expect(walking, band).toBeGreaterThanOrEqual(4)
      expect(container.querySelectorAll('[data-part="basket"]').length, band).toBe(2)
    })
  }

  it("lights the oil lamps at night and not in the morning, wide and tall", async () => {
    for (const shape of SHAPES) {
      const night = await draw("night", shape)
      const lamps = night.container.querySelectorAll('[data-mover="lamp"]').length
      night.unmount()
      const morning = await draw("morning", shape)
      expect(lamps, shape).toBeGreaterThan(4)
      expect(morning.container.querySelectorAll('[data-mover="lamp"]').length, shape).toBe(0)
      morning.unmount()
    }
  })

  it("streaks a shooting star over the phone's night only", async () => {
    const tall = await draw("night", "tall")
    expect(movers(tall.container)).toContain("shooting-star")
    tall.unmount()
    const wide = await draw("night", "wide")
    expect(movers(wide.container)).not.toContain("shooting-star")
  })

  it.each(BANDS)("%s tall is one flat svg, laid out for the phone", async (band) => {
    const { container } = await draw(band, "tall")
    expect(container.querySelectorAll("svg").length).toBe(1)
    expect(container.innerHTML).not.toContain("scale(0.36)")
  })
})
