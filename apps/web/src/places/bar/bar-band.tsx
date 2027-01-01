import type { ComponentType } from "react"
import { SceneFrame } from "../draw/scene-frame"
import type { BandArt } from "../place-types"
import type { TimeBand } from "../time-band"
import { BarScene } from "./scene"
import { TallBar } from "./tall-bar"

// D123: one band of the bar, the whole room when wide and the phone's own view when tall.

export const EDGE = 3
export const GRAIN = 0.26

type TableProps = { phone?: boolean }

export function barBand(band: TimeBand, Table: ComponentType<TableProps>): BandArt {
  return function BarBand({ shape }) {
    const sceneId = `bar-${band}-${shape}`
    const look = { sceneId, edge: EDGE, grain: GRAIN }
    return shape === "wide" ? (
      <SceneFrame {...look} shape="wide" art={<BarScene band={band} table={<Table />} />} />
    ) : (
      <TallBar {...look} band={band} table={<Table phone />} />
    )
  }
}
