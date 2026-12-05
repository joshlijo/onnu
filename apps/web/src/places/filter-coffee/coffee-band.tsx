import type { ReactNode } from "react"
import { at, Clip, Fill, Stroke } from "../draw/paint"
import { f, pts, wob } from "../draw/paths"
import { SceneFrame, SceneLayers } from "../draw/scene-frame"
import { archPath, PatternField } from "../draw/scenery"
import type { BandArt } from "../place-types"
import type { TimeBand } from "../time-band"

/** One filter coffee band as the mockup draws it (coffee.js, coffee-day.js). */
export type CoffeeScene = {
  edge: number
  grain: number
  art: (sceneId: string) => ReactNode
  movers: (sceneId: string) => ReactNode
  /** The tall scene's field colour and its little tumbler motif. */
  field: string
  motif: string
}

// coffee.js kTall: the wide scene, scaled into an arch over a field of little tumblers.
const ARCH = archPath(55, 70, 280, 350, 2)
const ARCH_SCALE = 0.36
const ARCH_FRAME = "#6a4436"
const INNER_AT = at(f(195 - 500 * ARCH_SCALE), f(250 - 470 * ARCH_SCALE), ARCH_SCALE)

function Motif({
  x,
  y,
  row,
  col,
  colour,
}: {
  x: number
  y: number
  row: number
  col: number
  colour: string
}): ReactNode {
  return (
    <>
      <Fill
        d={wob(
          pts([x - 12, y + 6, x + 12, y + 6, x + 9, y + 14, x - 9, y + 14]),
          1,
          100 + row * 7 + col
        )}
        fill={colour}
      />
      <Fill
        d={wob(
          pts([x - 7, y - 8, x + 7, y - 8, x + 5, y + 6, x - 5, y + 6]),
          1,
          200 + row * 7 + col
        )}
        fill={colour}
      />
    </>
  )
}

export function coffeeBand(band: TimeBand, scene: CoffeeScene): BandArt {
  return function CoffeeBand({ shape }) {
    const sceneId = `filter-coffee-${band}-${shape}`
    const layers = (id: string): ReactNode => (
      <SceneLayers
        sceneId={id}
        shape="wide"
        edge={scene.edge}
        grain={scene.grain}
        art={scene.art(id)}
        movers={scene.movers(id)}
      />
    )
    if (shape === "wide") {
      return (
        <SceneFrame
          sceneId={sceneId}
          shape="wide"
          edge={scene.edge}
          grain={scene.grain}
          art={scene.art(sceneId)}
          movers={scene.movers(sceneId)}
        />
      )
    }
    const art = (
      <>
        <rect width="390" height="844" fill={scene.field} />
        <PatternField
          seed={9}
          draw={(x, y, row, col) => <Motif x={x} y={y} row={row} col={col} colour={scene.motif} />}
        />
        <Clip id={`${sceneId}s`} d={ARCH}>
          <g transform={INNER_AT}>{layers(`${sceneId}-inner`)}</g>
        </Clip>
        <Stroke d={ARCH} stroke={ARCH_FRAME} width={10} />
      </>
    )
    return <SceneFrame sceneId={sceneId} shape="tall" art={art} />
  }
}
