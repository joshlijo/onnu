import { createContext, use, type ReactNode } from "react"
import { SCENE_SIZE, VIEW_BOX } from "../scene-shape"
import { EdgeFilter, SceneGrainFilter } from "./filters"
import { useEdgesFit } from "./use-edges-fit"
import { useFrameClass } from "./use-frame-class"

// D281: a phone scene as a stack of sheets. WebKit redraws a filter on every frame that anything
// inside it moves, so the still art sits in filtered svg sheets and each mover is an HTML element
// between them, which the browser only has to slide. Children are drawn back to front.

const { width, height } = SCENE_SIZE.tall

/** The stack's edge filter, or null when it has none. */
const EdgeContext = createContext<string | null>(null)

function Sheet({ spill = false, children }: { spill?: boolean; children: ReactNode }): ReactNode {
  return (
    <svg
      className={spill ? "scene-sheet spill" : "scene-sheet"}
      viewBox={VIEW_BOX.tall}
      preserveAspectRatio="xMidYMid slice"
    >
      {children}
    </svg>
  )
}

/** Cut paper: art with the scene's hand-cut edges, inside a still sheet. */
export function Cut({ children }: { children: ReactNode }): ReactNode {
  const edgeId = use(EdgeContext)
  return edgeId === null ? children : <g filter={`url(#${edgeId})`}>{children}</g>
}

/**
 * A sheet that never moves: cut paper, with see-through light between the cuts. Light stays out
 * of the filter, where WebKit would brighten it over this sheet's art but not over the sheets
 * below (D282).
 */
export function StillSheet({ children }: { children: ReactNode }): ReactNode {
  return <Sheet>{children}</Sheet>
}

/** A still sheet that is all cut paper. */
export function Still({ children }: { children: ReactNode }): ReactNode {
  return (
    <StillSheet>
      <Cut>{children}</Cut>
    </StillSheet>
  )
}

type MoverProps = { className: string; name?: string; children: ReactNode }

/** The element that moves; its distances are in scene units, `var(--u)`. Movers may nest. */
export function Mover({ className, name, children }: MoverProps): ReactNode {
  return (
    <div className={`scene-mover ${className}`} data-mover={name}>
      {children}
    </div>
  )
}

/** A mover's drawing. It may reach past the screen, and only its own still filter may touch it. */
export function MoverSheet({ children }: { children: ReactNode }): ReactNode {
  return <Sheet spill>{children}</Sheet>
}

type StackProps = {
  sceneId: string
  /** Edge wobble scale; left out, the still art is drawn without it. */
  edge?: number
  /** Grain opacity over the whole scene; left out, no grain. */
  grain?: number
  children: ReactNode
}

export function SceneStack({ sceneId, edge, grain, children }: StackProps): ReactNode {
  const className = useFrameClass()
  const edgesFit = useEdgesFit({ width, height, margin: edge ?? 0 })
  const wobble = edgesFit ? edge : undefined
  const edgeId = `${sceneId}-edge`
  const grainId = `${sceneId}-grain`
  return (
    <div className={`${className} scene-stack`} aria-hidden="true" data-testid="scene-frame">
      <Sheet>
        <defs>
          {wobble === undefined ? null : (
            <EdgeFilter id={edgeId} width={width} height={height} scale={wobble} />
          )}
          {grain === undefined ? null : <SceneGrainFilter id={grainId} />}
        </defs>
      </Sheet>
      <EdgeContext value={wobble === undefined ? null : edgeId}>{children}</EdgeContext>
      {grain === undefined ? null : (
        <Sheet>
          <rect width={width} height={height} filter={`url(#${grainId})`} opacity={grain} />
        </Sheet>
      )}
    </div>
  )
}
