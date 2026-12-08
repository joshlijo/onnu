import { placeBand, type PlaceScene } from "../place-band"
import type { BandArt } from "../place-types"
import type { TimeBand } from "../time-band"

/** One filter coffee band as the mockup draws it (coffee.js, coffee-day.js, coffee-tall-four.js). */
export type CoffeeScene = PlaceScene

export const coffeeBand = (band: TimeBand, wide: CoffeeScene, tall: CoffeeScene): BandArt =>
  placeBand("filter-coffee", band, wide, tall)
