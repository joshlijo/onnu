import type { ReactNode } from "react"
import { f } from "../draw/paths"
import type { TimeBand } from "../time-band"
import { Chandelier } from "./chandelier"
import { EyeRoom, STANDING_SCALE } from "./eye-room"
import { EdgeBacks, SideTables } from "./neighbours"
import { BEER, FROTH, type Tray } from "./people"
import { CHANDELIER, RoomLight } from "./room-light"
import { AtBar } from "./crowd"
import { RoomTables } from "./room-tables"
import { EmptyChair, Mopper, Waiter } from "./seated"
import { Marble } from "./table-pieces"
import { FAR_EDGE_Y, FLOOR, ppm, ROOM_VIEW as pb, TABLE_VIEW } from "./views"

// D132-D134 (bar-ground-four.js groundBand): the bar seated on the floor. The room, its people
// and its light through the eye-level camera; then our marble table, the empty chair across it
// and the band's things on it through the table's camera.

// The mockup seeds its marble from the scene id: "gf0".length * 7 + 3.
const MARBLE_SEED = 24
const CHANDELIER_SCALE = 0.0062
const MOPPER_AT = [1.2, 3.4] as const
const WAITER_AT = [0, 2.9] as const
const TRAY: Record<TimeBand, Tray> = {
  morning: { drink: "#e8eef2", top: "#ffffff" },
  day: { drink: "#e6eec0", top: "#f6fae6" },
  evening: { drink: BEER, top: FROTH },
  night: { drink: "#6e2c12", top: "#c8a070" },
}

export function Room({ band }: { band: TimeBand }): ReactNode {
  const chandelier = pb(...CHANDELIER)
  const mopper = pb(...MOPPER_AT, FLOOR)
  return (
    <>
      <EyeRoom pr={pb} seed={1000} bartenders={band !== "morning"} />
      <AtBar pr={pb} seed={1200} band={band} />
      <Chandelier
        x={f(chandelier[0])}
        y={f(chandelier[1])}
        s={f(ppm(pb, CHANDELIER[0], CHANDELIER[1]) * CHANDELIER_SCALE)}
      />
      <RoomTables pr={pb} band={band} />
      {band === "morning" ? (
        <Mopper
          x={f(mopper[0])}
          y={f(mopper[1])}
          s={ppm(pb, ...MOPPER_AT) * STANDING_SCALE}
          seed={1105}
        />
      ) : null}
      <Waiter
        y={pb(...WAITER_AT, FLOOR)[1]}
        s={ppm(pb, ...WAITER_AT) * STANDING_SCALE}
        seed={1020}
        tray={TRAY[band]}
      />
    </>
  )
}

/** One band of the bar, wide, before the frame's edge and grain. */
export function BarScene({ band, table }: { band: TimeBand; table: ReactNode }): ReactNode {
  return (
    <>
      <Room band={band} />
      <SideTables band={band} />
      <RoomLight pr={pb} band={band} />
      <EmptyChair x={800} y={FAR_EDGE_Y + 10} s={3.2} seed={1030} />
      <EdgeBacks band={band} />
      <Marble pr={TABLE_VIEW} seed={MARBLE_SEED} />
      {table}
    </>
  )
}

/** The phone's room: everything behind our table, edges included (bar-tall.js barTallParts). */
export function TallRoom({ band }: { band: TimeBand }): ReactNode {
  return (
    <>
      <Room band={band} />
      <SideTables band={band} />
      <RoomLight pr={pb} band={band} />
      <EdgeBacks band={band} />
    </>
  )
}

/** The phone's table: the empty chair across, our marble and what is on it. */
export function TallTable({ table }: { table: ReactNode }): ReactNode {
  return (
    <>
      <EmptyChair x={800} y={FAR_EDGE_Y + 10} s={3.2} seed={1030} />
      <Marble pr={TABLE_VIEW} seed={MARBLE_SEED} />
      {table}
    </>
  )
}
