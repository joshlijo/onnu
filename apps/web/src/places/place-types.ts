import type { ReactNode } from "react"
import type { SceneShape } from "./scene-shape"
import type { TimeBand } from "./time-band"

/** One band of one place, drawn wide or tall (D122, D124). */
export type BandArt = (props: { shape: SceneShape }) => ReactNode

// Every place draws all four bands (D122); the typecheck is what proves none was left out.
export type PlaceBands = Record<TimeBand, BandArt>
