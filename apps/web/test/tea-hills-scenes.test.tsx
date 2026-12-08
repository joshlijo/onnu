import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { loadPlace } from "../src/places/load-place"
import type { SceneShape } from "../src/places/scene-shape"
import type { TimeBand } from "../src/places/time-band"

// A32 Task 13, A35 D138-D144: the tea hills' four bands, each drawn wide and tall.

async function draw(band: TimeBand, shape: SceneShape) {
  const Art = (await loadPlace("tea-hills"))[band]
  if (Art === undefined) throw new Error(`tea-hills ${band} is not drawn`)
  return render(<Art shape={shape} />)
}

const movers = (container: HTMLElement): string[] =>
  Array.from(container.querySelectorAll("[data-mover]")).map(
    (el) => el.getAttribute("data-mover") ?? ""
  )

const count = (container: HTMLElement, selector: string): number =>
  container.querySelectorAll(selector).length

const SHAPES: readonly SceneShape[] = ["wide", "tall"]
const BANDS: readonly [TimeBand, readonly string[]][] = [
  ["morning", ["mist", "cloud"]],
  ["day", ["cloud-shadow", "cloud"]],
  ["evening", ["mist", "cloud"]],
  ["night", ["mist", "star", "shooting-star"]],
]

describe("D123 D138 the tea hills' four bands", () => {
  for (const shape of SHAPES) {
    it.each(BANDS)(`%s keeps its movers, ${shape}`, async (band, expected) => {
      const { container } = await draw(band, shape)
      const found = movers(container)
      for (const name of expected) expect(found, `${band} ${name}`).toContain(name)
    })

    it(`only the day has pluckers in saris, ${shape}`, async () => {
      const day = await draw("day", shape)
      expect(count(day.container, '[data-part="plucker"]'), "day").toBeGreaterThanOrEqual(6)
      day.unmount()
      for (const band of ["morning", "evening", "night"] as const) {
        const other = await draw(band, shape)
        expect(count(other.container, '[data-part="plucker"]'), band).toBe(0)
        other.unmount()
      }
    })

    it(`the mist is thick at dawn and absent at midday, ${shape}`, async () => {
      const morning = await draw("morning", shape)
      const day = await draw("day", shape)
      expect(count(morning.container, '[data-mover="mist"]'), "morning").toBeGreaterThanOrEqual(3)
      expect(count(day.container, '[data-mover="mist"]'), "day").toBe(0)
    })
  }

  it("the phone's dawn is a sea of mist with hilltops standing out of it", async () => {
    const { container } = await draw("morning", "tall")
    expect(count(container, '[data-part="mist-sea"]')).toBe(1)
    expect(count(container, '[data-part="hilltop"]')).toBe(3)
  })

  it("the phone's night streaks a shooting star and the day does not", async () => {
    const night = await draw("night", "tall")
    expect(movers(night.container)).toContain("shooting-star")
    night.unmount()
    const day = await draw("day", "tall")
    expect(movers(day.container)).not.toContain("shooting-star")
  })

  it("the hut's window glows at evening and night and not by day", async () => {
    for (const shape of SHAPES) {
      for (const [band, glows] of [
        ["morning", false],
        ["day", false],
        ["evening", true],
        ["night", true],
      ] as const) {
        const { container, unmount } = await draw(band, shape)
        expect(count(container, '[data-part="hut-glow"]'), `${shape} ${band}`).toBe(glows ? 1 : 0)
        unmount()
      }
    }
  })

  it.each(BANDS)("%s tall is one flat svg, laid out for the phone", async (band) => {
    const { container } = await draw(band, "tall")
    expect(container.querySelectorAll("svg").length).toBe(1)
    expect(container.innerHTML).not.toContain("scale(0.24)")
  })
})
