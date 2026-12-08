import type { ReactNode } from "react"
import { SceneFrame } from "../draw/scene-frame"
import type { BandArt } from "../place-types"
import type { TimeBand } from "../time-band"

/** One beach band as the mockup draws it (a.js, a2.js, beach-tall-four.js). */
export type BeachScene = {
  edge: number
  grain: number
  art: (sceneId: string) => ReactNode
  movers: () => ReactNode
}

/** A band drawn wide for a laptop and, separately, tall for the phone (D138, D140). */
export function beachBand(band: TimeBand, wide: BeachScene, tall: BeachScene): BandArt {
  return function BeachBand({ shape }) {
    const scene = shape === "wide" ? wide : tall
    const sceneId = `beach-${band}-${shape}`
    return (
      <SceneFrame
        sceneId={sceneId}
        shape={shape}
        edge={scene.edge}
        grain={scene.grain}
        art={scene.art(sceneId)}
        movers={scene.movers()}
      />
    )
  }
}
