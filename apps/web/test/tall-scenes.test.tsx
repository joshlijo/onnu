import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { loadPlace } from "../src/places/load-place"
import type { SceneShape } from "../src/places/scene-shape"
import type { TimeBand } from "../src/places/time-band"

// A35 D138-D146: the phone's scenes are drawn for the phone, not an arch over the wide scene.

async function draw(place: "bar" | "filter-coffee", band: TimeBand, shape: SceneShape) {
  const Art = (await loadPlace(place))[band]
  if (Art === undefined) throw new Error(`${place} ${band} is not drawn`)
  return render(<Art shape={shape} />)
}

const movers = (container: HTMLElement): string[] =>
  Array.from(container.querySelectorAll("[data-mover]")).map(
    (el) => el.getAttribute("data-mover") ?? ""
  )

describe("D146 the arch code is gone", () => {
  it("no longer exports archPath or PatternField", async () => {
    const scenery = await import("../src/places/draw/scenery")
    expect(Object.keys(scenery)).not.toContain("archPath")
    expect(Object.keys(scenery)).not.toContain("PatternField")
  })
})

describe("D140 D141 the filter coffee's tall bands", () => {
  const bands: readonly [TimeBand, readonly string[]][] = [
    ["morning", ["steam", "boiler-steam", "bus"]],
    ["day", ["leaf", "steam"]],
    ["evening", ["rain", "curtain", "flame", "steam"]],
    ["night", ["bulb", "plane", "steam"]],
  ]

  it.each(bands)("%s keeps its movers in the tall scene", async (band, expected) => {
    const { container } = await draw("filter-coffee", band, "tall")
    const found = movers(container)
    for (const name of expected) expect(found, `${band} ${name}`).toContain(name)
  })

  it.each(bands)("%s stands both tumblers' steam up", async (band) => {
    const { container } = await draw("filter-coffee", band, "tall")
    expect(movers(container).filter((name) => name === "steam").length).toBe(2)
  })

  it("leaves the squirrel off the phone's day band and on the wide one", async () => {
    const tall = await draw("filter-coffee", "day", "tall")
    expect(movers(tall.container)).not.toContain("squirrel")
    tall.unmount()
    const wide = await draw("filter-coffee", "day", "wide")
    expect(movers(wide.container)).toContain("squirrel")
  })

  it.each(bands)("%s has no arch and no scaled copy of the wide scene", async (band) => {
    const { container } = await draw("filter-coffee", band, "tall")
    expect(container.innerHTML).not.toContain("scale(0.36)")
    expect(container.querySelectorAll("svg").length).toBe(1)
  })
})

describe("D142 the bar's tall layout, way D", () => {
  it.each(["morning", "day", "evening", "night"] as const)(
    "%s draws the room at 1.25 and our table at 0.4, with the waiter",
    async (band) => {
      const { container } = await draw("bar", band, "tall")
      expect(container.querySelector('g[transform$="scale(1.25)"]'), band).not.toBeNull()
      expect(container.querySelector('g[transform$="scale(0.4)"]'), band).not.toBeNull()
      expect(container.innerHTML).not.toContain("scale(0.42)")
      expect(movers(container)).toContain("waiter")
    }
  )

  it("brings the evening's beer tower in from the table's edge, only on the phone", async () => {
    const tall = await draw("bar", "evening", "tall")
    const wide = await draw("bar", "evening", "wide")
    const tower = (c: HTMLElement): string | null =>
      c.querySelector('[data-hero="beer-tower"]')?.getAttribute("data-at") ?? null
    expect(tower(tall.container)).toBe("-0.13,0.17")
    expect(tower(wide.container)).toBe("-0.29,0.17")
  })
})
