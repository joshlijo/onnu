import { f } from "../draw/paths"
import type { TimeBand } from "../time-band"
import { STANDING_SCALE } from "./eye-room"
import { BEER, FROTH, type Tray } from "./people"
import { CHANDELIER } from "./room-light"
import { FLOOR, ppm, ROOM_VIEW as pb } from "./views"

// Where the room's lamp and its standing people are, through the eye-level camera (D132-D134).

const CHANDELIER_SCALE = 0.0062
const MOPPER_AT = [1.2, 3.4] as const
const WAITER_AT = [0, 2.9] as const
const TRAY: Record<TimeBand, Tray> = {
  morning: { drink: "#e8eef2", top: "#ffffff" },
  day: { drink: "#e6eec0", top: "#f6fae6" },
  evening: { drink: BEER, top: FROTH },
  night: { drink: "#6e2c12", top: "#c8a070" },
}

const lamp = pb(...CHANDELIER)
const mopper = pb(...MOPPER_AT, FLOOR)

export const CHANDELIER_PLACE = {
  x: f(lamp[0]),
  y: f(lamp[1]),
  s: f(ppm(pb, CHANDELIER[0], CHANDELIER[1]) * CHANDELIER_SCALE),
}

export const MOPPER_PLACE = {
  x: f(mopper[0]),
  y: f(mopper[1]),
  s: ppm(pb, ...MOPPER_AT) * STANDING_SCALE,
  seed: 1105,
}

export type WaiterPlace = { y: number; s: number; seed: number; tray: Tray }

export const waiterPlace = (band: TimeBand): WaiterPlace => ({
  y: pb(...WAITER_AT, FLOOR)[1],
  s: ppm(pb, ...WAITER_AT) * STANDING_SCALE,
  seed: 1020,
  tray: TRAY[band],
})
