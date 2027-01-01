import type { ReactNode } from "react"
import { EdgeFilter } from "../draw/filters"
import { at } from "../draw/paint"
import { f } from "../draw/paths"
import { Cut, Mover, MoverSheet, SceneStack, Still, StillSheet } from "../draw/scene-stack"
import type { TimeBand } from "../time-band"
import { ChandelierGlow, ChandelierLamp } from "./chandelier"
import { EdgeBacks, SideTables } from "./neighbours"
import { MorningDust, RoomLight } from "./room-light"
import { CHANDELIER_PLACE, waiterPlace } from "./room-places"
import { RoomBack, RoomFloor, TallTable } from "./scene"
import { WAITER_X, WaiterFigure } from "./seated"
import { TableLight } from "./table-light"
import { EYE_LINE, FAR_EDGE_Y, ROOM_VIEW } from "./views"

// D123, D142: way D of phone-bar-tall.html: the eye-level room scaled up with its eye line at
// y 430, our table scaled down and centred with its far edge at y 500, on the band's field
// colour. D281: drawn as a stack, with the chandelier's glow and the waiter between its sheets.

const TALL_MIDDLE = 195
const ROOM_SCALE = 1.25
const ROOM_EYE_AT = 430
const TABLE_SCALE = 0.4
const TABLE_FAR_EDGE_AT = 500
// The wide view box's middle column, where both cameras centre.
const MIDDLE = 800
// bar-tall.js BAR_TALL_BG.
export const FIELD: Record<TimeBand, string> = {
  morning: "#dfe6ee",
  day: "#eee4cc",
  evening: "#3a2030",
  night: "#1e1428",
}

// The room with its column `x` in the middle of the phone.
const roomAround = (x: number): string =>
  at(f(TALL_MIDDLE - x * ROOM_SCALE), f(ROOM_EYE_AT - EYE_LINE * ROOM_SCALE), ROOM_SCALE)
export const ROOM_AT = roomAround(MIDDLE)
export const TABLE_AT = at(
  f(TALL_MIDDLE - MIDDLE * TABLE_SCALE),
  f(TABLE_FAR_EDGE_AT - FAR_EDGE_Y * TABLE_SCALE),
  TABLE_SCALE
)
// The waiter is drawn in the middle of his own sheet, so that stays one screen wide; bar.css
// takes the difference out of his walk.
const WAITER_ROOM_AT = roomAround(WAITER_X)

// His hand-cut edges, in room units: the scene's wobble (frequency 0.03) through the room's
// scale, over the part of the room he is drawn in.
const WAITER_FREQUENCY = 0.03 * ROOM_SCALE
const WAITER_AREA = { origin: { x: 1100, y: 200 }, width: 300, height: 560 }

type Props = { sceneId: string; band: TimeBand; edge: number; grain: number; table: ReactNode }

function Walker({ sceneId, band, edge }: Pick<Props, "sceneId" | "band" | "edge">): ReactNode {
  const id = `${sceneId}-waiter-edge`
  return (
    <Mover className="bar-walk-tall" name="waiter">
      <Mover className="bar-bob-tall">
        <MoverSheet>
          <defs>
            <EdgeFilter
              id={id}
              {...WAITER_AREA}
              scale={edge / ROOM_SCALE}
              frequency={WAITER_FREQUENCY}
            />
          </defs>
          <g transform={WAITER_ROOM_AT}>
            <g filter={`url(#${id})`}>
              <WaiterFigure {...waiterPlace(band)} />
            </g>
          </g>
        </MoverSheet>
      </Mover>
    </Mover>
  )
}

function InRoom({ children }: { children: ReactNode }): ReactNode {
  return <g transform={ROOM_AT}>{children}</g>
}

/** The people nearest us, then our table with its light and the things on it. */
function Nearest({ band, table }: Pick<Props, "band" | "table">): ReactNode {
  return (
    <>
      <Cut>
        <InRoom>
          <EdgeBacks band={band} />
        </InRoom>
        <g transform={TABLE_AT}>
          <TallTable />
        </g>
      </Cut>
      <g transform={TABLE_AT} data-light="table">
        <TableLight band={band} phone />
      </g>
      <Cut>
        <g transform={TABLE_AT}>{table}</g>
      </Cut>
    </>
  )
}

/** Everything in front of the waiter. The morning's twinkling dust needs a sheet of its own. */
function Front({ band, table }: Pick<Props, "band" | "table">): ReactNode {
  const neighbours = (
    <>
      <Cut>
        <InRoom>
          <SideTables band={band} />
        </InRoom>
      </Cut>
      <g transform={ROOM_AT} data-light="room">
        <RoomLight pr={ROOM_VIEW} band={band} />
      </g>
    </>
  )
  const nearest = <Nearest band={band} table={table} />
  if (band !== "morning") {
    return (
      <StillSheet>
        {neighbours}
        {nearest}
      </StillSheet>
    )
  }
  return (
    <>
      <StillSheet>{neighbours}</StillSheet>
      <MoverSheet>
        <InRoom>
          <MorningDust pr={ROOM_VIEW} />
        </InRoom>
      </MoverSheet>
      <StillSheet>{nearest}</StillSheet>
    </>
  )
}

/** The phone's bar, back to front. */
export function TallBar({ sceneId, band, edge, grain, table }: Props): ReactNode {
  return (
    <SceneStack sceneId={sceneId} edge={edge} grain={grain}>
      <Still>
        <rect width="390" height="844" fill={FIELD[band]} />
        <InRoom>
          <RoomBack band={band} />
        </InRoom>
      </Still>
      <Mover className="bar-glow" name="chandelier-glow">
        <MoverSheet>
          <InRoom>
            <ChandelierGlow {...CHANDELIER_PLACE} />
          </InRoom>
        </MoverSheet>
      </Mover>
      <Still>
        <InRoom>
          <ChandelierLamp {...CHANDELIER_PLACE} />
          <RoomFloor band={band} />
        </InRoom>
      </Still>
      <Walker sceneId={sceneId} band={band} edge={edge} />
      <Front band={band} table={table} />
    </SceneStack>
  )
}
