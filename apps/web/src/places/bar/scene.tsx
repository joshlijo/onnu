import type { ReactNode } from "react"
import type { TimeBand } from "../time-band"
import { Chandelier } from "./chandelier"
import { EyeRoom } from "./eye-room"
import { EdgeBacks, SideTables } from "./neighbours"
import { MorningDust, RoomLight } from "./room-light"
import { CHANDELIER_PLACE, MOPPER_PLACE, waiterPlace } from "./room-places"
import { AtBar } from "./crowd"
import { RoomTables } from "./room-tables"
import { EmptyChair, Mopper, Waiter } from "./seated"
import { TableLight } from "./table-light"
import { Marble } from "./table-pieces"
import { FAR_EDGE_Y, ROOM_VIEW as pb, TABLE_VIEW } from "./views"

// D132-D134 (bar-ground-four.js groundBand): the bar seated on the floor. The room, its people
// and its light through the eye-level camera; then our marble table, the empty chair across it
// and the band's things on it through the table's camera.

// The mockup seeds its marble from the scene id: "gf0".length * 7 + 3.
const MARBLE_SEED = 24

/** The bar across the room and everyone at it. */
export function RoomBack({ band }: { band: TimeBand }): ReactNode {
  return (
    <>
      <EyeRoom pr={pb} seed={1000} bartenders={band !== "morning"} />
      <AtBar pr={pb} seed={1200} band={band} />
    </>
  )
}

/** The tables on the floor, and the mopper at opening time. */
export function RoomFloor({ band }: { band: TimeBand }): ReactNode {
  return (
    <>
      <RoomTables pr={pb} band={band} />
      {band === "morning" ? <Mopper {...MOPPER_PLACE} /> : null}
    </>
  )
}

/** One band of the bar, wide, before the frame's edge and grain. */
export function BarScene({ band, table }: { band: TimeBand; table: ReactNode }): ReactNode {
  return (
    <>
      <RoomBack band={band} />
      <Chandelier {...CHANDELIER_PLACE} />
      <RoomFloor band={band} />
      <Waiter {...waiterPlace(band)} />
      <SideTables band={band} />
      <RoomLight pr={pb} band={band} />
      {band === "morning" ? <MorningDust pr={pb} /> : null}
      <EmptyChair x={800} y={FAR_EDGE_Y + 10} s={3.2} seed={1030} />
      <EdgeBacks band={band} />
      <Marble pr={TABLE_VIEW} seed={MARBLE_SEED} />
      <TableLight band={band} />
      {table}
    </>
  )
}

/** The phone's empty table: the chair across from us and our marble. */
export function TallTable(): ReactNode {
  return (
    <>
      <EmptyChair x={800} y={FAR_EDGE_Y + 10} s={3.2} seed={1030} />
      <Marble pr={TABLE_VIEW} seed={MARBLE_SEED} />
    </>
  )
}
