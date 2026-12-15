import type { ReactNode } from "react"
import { SCENE_SIZE, VIEW_BOX, type SceneShape } from "../scene-shape"
import { REDUCE_MOTION_QUERY, useMediaQuery } from "../use-media-query"
import { usePageHidden } from "../use-page-hidden"
import { EdgeFilter, GrainFilter } from "./filters"
import { useEdgesFit } from "./use-edges-fit"

// Every approved scene draws its grain with grainDef(u, 3, 1.2).
const SCENE_GRAIN_STRENGTH = 3
const SCENE_GRAIN_CONTRAST = 1.2

type LayersProps = {
  sceneId: string
  shape: SceneShape
  defs?: ReactNode
  art: ReactNode
  movers?: ReactNode
  /** Edge wobble scale; left out, the art is drawn without it. */
  edge?: number
  /** Grain opacity over the whole scene; left out, no grain. */
  grain?: number
}

/**
 * One scene's layers without the <svg>: filters, the wobbled art, the movers outside the wobble,
 * then the grain on top.
 */
function SceneLayers({ sceneId, shape, defs, art, movers, edge, grain }: LayersProps): ReactNode {
  const edgeId = `${sceneId}-edge`
  const grainId = `${sceneId}-grain`
  const { width, height } = SCENE_SIZE[shape]
  const edgesFit = useEdgesFit({ width, height, margin: edge ?? 0 })
  const wobble = edgesFit ? edge : undefined
  return (
    <>
      {wobble === undefined && grain === undefined && defs === undefined ? null : (
        <defs>
          {grain === undefined ? null : (
            <GrainFilter
              id={grainId}
              strength={SCENE_GRAIN_STRENGTH}
              contrast={SCENE_GRAIN_CONTRAST}
            />
          )}
          {wobble === undefined ? null : (
            <EdgeFilter id={edgeId} width={width} height={height} scale={wobble} />
          )}
          {defs}
        </defs>
      )}
      {wobble === undefined ? art : <g filter={`url(#${edgeId})`}>{art}</g>}
      {movers}
      {grain === undefined ? null : (
        <rect width={width} height={height} filter={`url(#${grainId})`} opacity={grain} />
      )}
    </>
  )
}

/** D124-D126: the scene's <svg>, filling the screen, hidden from readers, still or paused. */
export function SceneFrame(props: LayersProps): ReactNode {
  const still = useMediaQuery(REDUCE_MOTION_QUERY)
  const paused = usePageHidden()
  const className = ["scene-frame", still ? "still" : "", paused ? "paused" : ""]
    .filter(Boolean)
    .join(" ")
  return (
    <svg
      className={className}
      viewBox={VIEW_BOX[props.shape]}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      data-testid="scene-frame"
    >
      <SceneLayers {...props} />
    </svg>
  )
}
