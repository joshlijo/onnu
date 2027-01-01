import type { ReactNode } from "react"
import { SceneFrame } from "./draw/scene-frame"
import { SceneStack } from "./draw/scene-stack"
import type { PlaceId } from "./place-ids"
import type { BandArt } from "./place-types"
import type { TimeBand } from "./time-band"

/** One band as a mockup draws it: its edge wobble, its grain, the still art and the movers. */
export type SceneArt = {
  edge: number
  grain: number
  art: (sceneId: string) => ReactNode
  movers: (sceneId: string) => ReactNode
}

/** A phone band drawn as a stack, so nothing that moves sits inside its edge filter (D281). */
export type StackArt = Pick<SceneArt, "edge" | "grain"> & { sheets: () => ReactNode }

/** A band drawn wide for a laptop and, separately, tall for the phone (D138, D140). */
export function placeBand(
  place: PlaceId,
  band: TimeBand,
  wide: SceneArt,
  tall: SceneArt | StackArt
): BandArt {
  return function Band({ shape }) {
    const scene = shape === "wide" ? wide : tall
    const sceneId = `${place}-${band}-${shape}`
    if ("sheets" in scene) {
      return (
        <SceneStack sceneId={sceneId} edge={scene.edge} grain={scene.grain}>
          {scene.sheets()}
        </SceneStack>
      )
    }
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
