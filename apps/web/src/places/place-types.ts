import type { ReactNode } from "react"
import type { SceneShape } from "./scene-shape"
import type { TimeBand } from "./time-band"

/** One band of one place, drawn wide or tall (D122, D124). */
export type BandArt = (props: { shape: SceneShape }) => ReactNode

// Partial while the places are ported (A32 part 1); part 2 makes every band required.
export type PlaceBands = Partial<Record<TimeBand, BandArt>>
