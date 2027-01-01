import type { ReactNode } from "react"

// D126: the backdrop's grain and hand-cut edges, with common.js's grainDef and edgeDef defaults.

type GrainProps = {
  id: string
  strength?: number
  contrast?: number
  frequency?: number
  tint?: readonly [number, number, number]
}

const GRAIN_TINT = [0.1, 0.07, 0.05] as const
const GRAIN_OCTAVES = 2
const GRAIN_SEED = 7
const EDGE_OCTAVES = 2
const EDGE_SEED = 2

/** Paper grain: noise turned into a tinted alpha speckle, laid over the scene by a rect. */
export function GrainFilter({
  id,
  strength = 3,
  contrast = 1.3,
  frequency = 0.9,
  tint = GRAIN_TINT,
}: GrainProps): ReactNode {
  const [r, g, b] = tint
  const matrix = [0, 0, 0, 0, r, 0, 0, 0, 0, g, 0, 0, 0, 0, b, strength, 0, 0, 0, -contrast]
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={frequency}
        numOctaves={GRAIN_OCTAVES}
        seed={GRAIN_SEED}
      />
      <feColorMatrix type="matrix" values={matrix.join(" ")} />
    </filter>
  )
}

// Every approved scene draws its grain with grainDef(u, 3, 1.2).
const SCENE_GRAIN_STRENGTH = 3
const SCENE_GRAIN_CONTRAST = 1.2

export function SceneGrainFilter({ id }: { id: string }): ReactNode {
  return <GrainFilter id={id} strength={SCENE_GRAIN_STRENGTH} contrast={SCENE_GRAIN_CONTRAST} />
}

const SCENE_ORIGIN = { x: 0, y: 0 }

type EdgeProps = {
  id: string
  /** The size of the area the art is drawn in, in its own units. */
  width: number
  height: number
  /** The area's top left corner; the scene's own when left out. */
  origin?: { x: number; y: number }
  scale?: number
  frequency?: number
}

/**
 * Hand-cut edges: every shape's outline pushed about by low-frequency noise. The area is pinned to
 * the scene: left unset it follows what the art draws off screen, and WebKit draws nothing at all
 * once that grows too large. The margin gives the push something to reach at the screen's edge.
 */
export function EdgeFilter({
  id,
  width,
  height,
  origin = SCENE_ORIGIN,
  scale = 6,
  frequency = 0.03,
}: EdgeProps): ReactNode {
  return (
    <filter
      id={id}
      filterUnits="userSpaceOnUse"
      x={origin.x - scale}
      y={origin.y - scale}
      width={width + 2 * scale}
      height={height + 2 * scale}
    >
      <feTurbulence
        type="turbulence"
        baseFrequency={frequency}
        numOctaves={EDGE_OCTAVES}
        seed={EDGE_SEED}
        result="t"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="t"
        scale={scale}
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  )
}
