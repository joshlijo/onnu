import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { loadPlace } from "../src/places/load-place"
import type { SceneShape } from "../src/places/scene-shape"
import type { TimeBand } from "../src/places/time-band"

// A32 Task 10, A35 D138-D144, A36 D147: the beach's four bands, each drawn wide and tall.

async function draw(band: TimeBand, shape: SceneShape) {
  const Art = (await loadPlace("beach"))[band]
  if (Art === undefined) throw new Error(`beach ${band} is not drawn`)
  return render(<Art shape={shape} />)
}

const movers = (container: HTMLElement): string[] =>
  Array.from(container.querySelectorAll("[data-mover]")).map(
    (el) => el.getAttribute("data-mover") ?? ""
  )

const SHAPES: readonly SceneShape[] = ["wide", "tall"]
const BANDS: readonly [TimeBand][] = [["morning"], ["day"], ["evening"], ["night"]]
// The wide day and night keep the mockups' still curtain, and only the tall day has the fan.
const MOVERS: Record<SceneShape, Record<TimeBand, readonly string[]>> = {
  wide: {
    morning: ["curtain", "kite", "wave", "cloud"],
    day: ["kite", "wave", "cloud"],
    evening: ["curtain", "wave", "flame", "birds", "cloud"],
    night: ["wave", "bulb", "star"],
  },
  tall: {
    morning: ["curtain", "kite", "wave", "cloud"],
    day: ["curtain", "kite", "wave", "fan", "cloud"],
    evening: ["curtain", "wave", "flame", "birds", "cloud"],
    night: ["curtain", "wave", "star"],
  },
}

describe("D123 D138 the beach's four bands", () => {
  for (const shape of SHAPES) {
    it.each(BANDS)(`%s keeps its movers, ${shape}`, async (band) => {
      const { container } = await draw(band, shape)
      const found = movers(container)
      for (const name of MOVERS[shape][band]) expect(found, `${band} ${name}`).toContain(name)
    })

    it.each(BANDS)(`%s stands two tender coconuts on the ledge, ${shape}`, async (band) => {
      const { container } = await draw(band, shape)
      expect(container.querySelectorAll('[data-part="coconut"]').length).toBe(2)
    })
  }

  it.each(BANDS)("%s tall is one flat svg with no arch and no scaled wide copy", async (band) => {
    const { container } = await draw(band, "tall")
    expect(container.querySelectorAll("svg").length).toBe(1)
    expect(container.innerHTML).not.toContain("scale(0.36)")
  })

  it("puts no filter coffee and no steam on the beach", async () => {
    for (const [band] of BANDS) {
      for (const shape of SHAPES) {
        const { container, unmount } = await draw(band, shape)
        expect(movers(container), `${band} ${shape}`).not.toContain("steam")
        unmount()
      }
    }
  })

  it("D147 the tall night hangs no bulb, so the moon is the night's only light", async () => {
    const { container } = await draw("night", "tall")
    expect(movers(container)).not.toContain("bulb")
  })

  it("D147 the tall night's moon sits beside the opponent panel, where the glow was", async () => {
    const { container } = await draw("night", "tall")
    const moons = container.querySelectorAll('[data-part="moon"]')
    expect(moons.length).toBe(1)
    expect(moons[0]?.getAttribute("data-cx")).toBe("305")
    expect(moons[0]?.getAttribute("data-cy")).toBe("118")
  })

  it("D148 the wide night keeps its bulb", async () => {
    const { container } = await draw("night", "wide")
    expect(movers(container)).toContain("bulb")
  })
})
