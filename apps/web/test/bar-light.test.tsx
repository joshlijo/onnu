import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { loadPlace } from "../src/places/load-place"
import { TIME_BANDS } from "../src/places/time-band"

// D282: WebKit brightens a see-through light inside a filter, but only over the art in the same
// sheet. A light that lies over two sheets then shows a seam: on the phone the empty chair came
// out paler than the waiter behind it. So the lights drawn over the room stay out of the filter.
describe("D282 the phone bar's light falls evenly over its sheets", () => {
  it.each(TIME_BANDS)("%s", async (band) => {
    const Art = (await loadPlace("bar"))[band]
    const { container } = render(<Art shape="tall" />)
    const lights = [...container.querySelectorAll('[data-light="room"], [data-light="table"]')]
    expect(lights.map((light) => light.getAttribute("data-light"))).toEqual(["room", "table"])
    for (const light of lights) expect(light.closest("[filter]")).toBeNull()
  })
})
