import type { ReactNode } from "react"
import { EDGE, GRAIN } from "../src/places/bar/bar-band"
import { Chandelier } from "../src/places/bar/chandelier"
import { EveningTable } from "../src/places/bar/evening"
import { EdgeBacks, SideTables } from "../src/places/bar/neighbours"
import { CHANDELIER_PLACE, waiterPlace } from "../src/places/bar/room-places"
import { RoomBack, RoomFloor, TallTable } from "../src/places/bar/scene"
import { Waiter } from "../src/places/bar/seated"
import { FIELD, ROOM_AT, TABLE_AT } from "../src/places/bar/tall-bar"
import { TableLight } from "../src/places/bar/table-light"
import { SceneFrame } from "../src/places/draw/scene-frame"

const BAND = "evening"

/** The phone's evening bar as it was before D281: one svg, with the movers inside its filter. */
export function OldBar(): ReactNode {
  return (
    <SceneFrame
      sceneId="old-bar"
      shape="tall"
      edge={EDGE}
      grain={GRAIN}
      art={
        <>
          <rect width="390" height="844" fill={FIELD[BAND]} />
          <g transform={ROOM_AT}>
            <RoomBack band={BAND} />
            <Chandelier {...CHANDELIER_PLACE} />
            <RoomFloor band={BAND} />
            <Waiter {...waiterPlace(BAND)} />
            <SideTables band={BAND} />
            <EdgeBacks band={BAND} />
          </g>
          <g transform={TABLE_AT}>
            <TallTable />
            <TableLight band={BAND} phone />
            <EveningTable phone />
          </g>
        </>
      }
    />
  )
}
