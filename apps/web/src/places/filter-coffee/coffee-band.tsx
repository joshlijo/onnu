import { placeBand, type SceneArt } from "../place-band"
import type { BandArt } from "../place-types"
import type { TimeBand } from "../time-band"

export const coffeeBand = (band: TimeBand, wide: SceneArt, tall: SceneArt): BandArt =>
  placeBand("filter-coffee", band, wide, tall)
