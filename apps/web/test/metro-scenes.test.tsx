import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { loadPlace } from "../src/places/load-place"
import type { SceneShape } from "../src/places/scene-shape"
import type { TimeBand } from "../src/places/time-band"

// A32 Task 11, A35 D138-D144: the metro's four bands, each drawn wide and tall.

async function draw(band: TimeBand, shape: SceneShape) {
  const Art = (await loadPlace("metro"))[band]
  if (Art === undefined) throw new Error(`metro ${band} is not drawn`)
  return render(<Art shape={shape} />)
}

const movers = (container: HTMLElement): string[] =>
  Array.from(container.querySelectorAll("[data-mover]")).map(
    (el) => el.getAttribute("data-mover") ?? ""
  )

const SHAPES: readonly SceneShape[] = ["wide", "tall"]
const BANDS: readonly [TimeBand, readonly string[]][] = [
  ["morning", ["train", "cloud"]],
  ["day", ["train", "cloud"]],
  ["evening", ["train", "cloud", "lamp"]],
  ["night", ["train", "star", "lamp"]],
]

describe("D123 D138 the metro's four bands", () => {
  for (const shape of SHAPES) {
    it.each(BANDS)(`%s keeps its movers, ${shape}`, async (band, expected) => {
      const { container } = await draw(band, shape)
      const found = movers(container)
      for (const name of expected) expect(found, `${band} ${name}`).toContain(name)
    })

    it.each(BANDS)(`%s runs one three-car train, ${shape}`, async (band) => {
      const { container } = await draw(band, shape)
      expect(container.querySelectorAll('[data-part="train-car"]').length).toBe(3)
    })
  }

  it("lights the skyline's windows at night and not in the morning, wide and tall", async () => {
    for (const shape of SHAPES) {
      const night = await draw("night", shape)
      const lit = night.container.querySelectorAll('rect[fill="#ffd36b"]').length
      night.unmount()
      const morning = await draw("morning", shape)
      expect(lit, shape).toBeGreaterThan(20)
      expect(morning.container.querySelectorAll('rect[fill="#ffd36b"]').length, shape).toBe(0)
      morning.unmount()
    }
  })

  it.each(BANDS)("%s tall is one flat svg with no arch and no scaled wide copy", async (band) => {
    const { container } = await draw(band, "tall")
    expect(container.querySelectorAll("svg").length).toBe(1)
    expect(container.innerHTML).not.toContain("scale(0.36)")
  })
})
