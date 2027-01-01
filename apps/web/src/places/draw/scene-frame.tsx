import type { ReactNode } from "react"
import { SCENE_SIZE, VIEW_BOX, type SceneShape } from "../scene-shape"
import { EdgeFilter, SceneGrainFilter } from "./filters"
import { useEdgesFit } from "./use-edges-fit"
import { useFrameClass } from "./use-frame-class"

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
          {grain === undefined ? null : <SceneGrainFilter id={grainId} />}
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
  const className = useFrameClass()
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
