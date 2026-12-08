import type { ComponentType, ReactNode } from "react"
import { at } from "../draw/paint"
import { f } from "../draw/paths"
import { SceneFrame } from "../draw/scene-frame"
import type { BandArt } from "../place-types"
import type { TimeBand } from "../time-band"
import { BarScene, TallRoom, TallTable } from "./scene"
import { EYE_LINE, FAR_EDGE_Y } from "./views"

// D123, D142: one band of the bar. Wide, the whole room. Tall, way D of phone-bar-tall.html: the
// eye-level room scaled up with its eye line at y 430, our table scaled down and centred with its
// far edge at y 500, on the band's field colour.

const EDGE = 3
const GRAIN = 0.26
const TALL_WIDTH = 390
const ROOM_SCALE = 1.25
const ROOM_EYE_AT = 430
const TABLE_SCALE = 0.4
const TABLE_FAR_EDGE_AT = 500
// The wide view box's middle column, where both cameras centre.
const MIDDLE = 800
// bar-tall.js BAR_TALL_BG.
const FIELD: Record<TimeBand, string> = {
  morning: "#dfe6ee",
  day: "#eee4cc",
  evening: "#3a2030",
  night: "#1e1428",
}
const ROOM_AT = at(
  f(TALL_WIDTH / 2 - MIDDLE * ROOM_SCALE),
  f(ROOM_EYE_AT - EYE_LINE * ROOM_SCALE),
  ROOM_SCALE
)
const TABLE_AT = at(
  f(TALL_WIDTH / 2 - MIDDLE * TABLE_SCALE),
  f(TABLE_FAR_EDGE_AT - FAR_EDGE_Y * TABLE_SCALE),
  TABLE_SCALE
)

type TableProps = { phone?: boolean }

export function barBand(band: TimeBand, Table: ComponentType<TableProps>): BandArt {
  return function BarBand({ shape }) {
    const sceneId = `bar-${band}-${shape}`
    const art: ReactNode =
      shape === "wide" ? (
        <BarScene band={band} table={<Table />} />
      ) : (
        <>
          <rect width="390" height="844" fill={FIELD[band]} />
          <g transform={ROOM_AT}>
            <TallRoom band={band} />
          </g>
          <g transform={TABLE_AT}>
            <TallTable table={<Table phone />} />
          </g>
        </>
      )
    return <SceneFrame sceneId={sceneId} shape={shape} edge={EDGE} grain={GRAIN} art={art} />
  }
}
