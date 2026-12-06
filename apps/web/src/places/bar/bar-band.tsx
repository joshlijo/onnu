import type { ReactNode } from "react"
import { at, Clip, Fill, path, Stroke } from "../draw/paint"
import { blob, f, pts, wob } from "../draw/paths"
import { SceneFrame, SceneLayers } from "../draw/scene-frame"
import { archPath, PatternField } from "../draw/scenery"
import type { BandArt } from "../place-types"
import type { TimeBand } from "../time-band"
import { BAR } from "./palette"
import { BarScene } from "./scene"

// D123, D135: one band of the bar, wide; and tall, the wide scene in an arch over a field of
// little beer mugs (bar-seat.js seatTall), the window centred on the beer tower's corner.

const EDGE = 3
const GRAIN = 0.26
const ARCH = archPath(55, 70, 280, 350, 2)
const ARCH_SCALE = 0.42
const INNER_AT = at(f(195 - 480 * ARCH_SCALE), f(250 - 560 * ARCH_SCALE), ARCH_SCALE)
// bar-four.js BANDS: the tall scene's field and motif colours.
const FIELD: Record<TimeBand, { field: string; motif: string }> = {
  morning: { field: "#dfe6ee", motif: "#c4ceda" },
  day: { field: "#eee4cc", motif: "#d8c8a4" },
  evening: { field: "#3a2030", motif: "#4e3448" },
  night: { field: "#1e1428", motif: "#3a2a48" },
}

/** A little beer mug, the tall scene's wallpaper. */
function Motif(props: {
  x: number
  y: number
  row: number
  col: number
  colour: string
}): ReactNode {
  const { x, y, row, col, colour } = props
  return (
    <>
      <Fill
        d={wob(
          pts([x - 9, y - 10, x + 7, y - 10, x + 6, y + 10, x - 8, y + 10]),
          1,
          300 + row * 7 + col
        )}
        fill={colour}
      />
      <Stroke d={path`M${x + 7} ${y - 5}q8 0 8 6t-8 6`} stroke={colour} width={3} />
      <Fill d={blob(x - 1, y - 12, 10, 4, 1, 400 + row * 7 + col)} fill={colour} />
    </>
  )
}

export function barBand(band: TimeBand, Table: () => ReactNode): BandArt {
  return function BarBand({ shape }) {
    const sceneId = `bar-${band}-${shape}`
    const art = <BarScene band={band} table={<Table />} />
    if (shape === "wide")
      return <SceneFrame sceneId={sceneId} shape="wide" edge={EDGE} grain={GRAIN} art={art} />
    const { field, motif } = FIELD[band]
    const tall = (
      <>
        <rect width="390" height="844" fill={field} />
        <PatternField
          seed={19}
          draw={(x, y, row, col) => <Motif x={x} y={y} row={row} col={col} colour={motif} />}
        />
        <Clip id={`${sceneId}s`} d={ARCH}>
          <g transform={INNER_AT}>
            <SceneLayers
              sceneId={`${sceneId}-inner`}
              shape="wide"
              edge={EDGE}
              grain={GRAIN}
              art={art}
            />
          </g>
        </Clip>
        <Stroke d={ARCH} stroke={BAR.wood} width={10} />
      </>
    )
    return <SceneFrame sceneId={sceneId} shape="tall" art={tall} />
  }
}
