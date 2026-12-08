import type { ReactNode } from "react"
import { SceneFrame } from "../draw/scene-frame"
import type { BandArt } from "../place-types"
import type { TimeBand } from "../time-band"

/** One filter coffee band as the mockup draws it (coffee.js, coffee-day.js, coffee-tall-four.js). */
export type CoffeeScene = {
  edge: number
  grain: number
  art: (sceneId: string) => ReactNode
  movers: (sceneId: string) => ReactNode
}

/** A band drawn wide for a laptop and, separately, tall for the phone (D138, D140). */
export function coffeeBand(band: TimeBand, wide: CoffeeScene, tall: CoffeeScene): BandArt {
  return function CoffeeBand({ shape }) {
    const scene = shape === "wide" ? wide : tall
    const sceneId = `filter-coffee-${band}-${shape}`
    return (
      <SceneFrame
        sceneId={sceneId}
        shape={shape}
        edge={scene.edge}
        grain={scene.grain}
        art={scene.art(sceneId)}
        movers={scene.movers(sceneId)}
      />
    )
  }
}
