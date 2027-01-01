import { render } from "@testing-library/react"
import { readdirSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { loadPlace } from "../src/places/load-place"
import { PLACE_IDS, type PlaceId } from "../src/places/place-ids"
import { TIME_BANDS, type TimeBand } from "../src/places/time-band"
import { read } from "./css-text"

// D281: WebKit redraws a filter on every frame that anything inside it moves, which made card
// flights jerk on an iPhone. So nothing that moves may sit inside a filter.

// Phone scenes not converted yet (D283). A place leaves this list when it is; the list ends empty.
const NOT_YET: Partial<Record<PlaceId, readonly TimeBand[]>> = {
  "tea-hills": TIME_BANDS,
  procession: TIME_BANDS,
  "filter-coffee": ["morning", "evening", "night"],
  metro: ["evening", "night"],
  "big-temple": ["evening", "night"],
  beach: ["evening", "night"],
}

// The names come from the stylesheets, not from data-mover, which some movers lack.
function movingClasses(): string[] {
  const files = readdirSync(resolve(process.cwd(), "src/places"), {
    recursive: true,
    encoding: "utf8",
  }).filter((file) => file.endsWith(".css"))
  const names = files.flatMap((file) => {
    const css = read(`src/places/${file}`).replace(/\/\*[\s\S]*?\*\//g, "")
    return [...css.matchAll(/([^{}]+){([^{}]*)}/g)]
      .filter(([, , body = ""]) => /animation(-name)?:\s*(?!none)/.test(body))
      .flatMap(([, selector = ""]) => [...selector.matchAll(/\.([\w-]+)/g)])
      .map((match) => match[1] ?? "")
  })
  return [...new Set(names)]
}

describe("D281 nothing moves inside a filter", () => {
  const moving = movingClasses()

  it("finds the movers in the stylesheets", () => {
    expect(moving).toEqual(expect.arrayContaining(["bar-glow", "place-twinkle"]))
  })

  it.each(PLACE_IDS)("%s, every band on a phone", async (place) => {
    const bands = await loadPlace(place)
    for (const band of TIME_BANDS) {
      const Art = bands[band]
      const { container, unmount } = render(<Art shape="tall" />)
      const inFilter = [...container.querySelectorAll(moving.map((name) => `.${name}`).join())]
        .filter((element) => element.closest("[filter]") !== null)
        .map((element) => element.getAttribute("class"))
      const label = `${place} ${band}`
      if (NOT_YET[place]?.includes(band) === true) {
        // A converted scene must leave the list.
        expect(inFilter.length, label).toBeGreaterThan(0)
      } else {
        expect(inFilter, label).toEqual([])
      }
      unmount()
    }
  })
})
