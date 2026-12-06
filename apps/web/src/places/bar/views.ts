import { camera, scaleAt, type Projector } from "./camera"

// D132 seated on the floor: two cameras. Our table is seen at 28 degrees with our eyes 0.76 m
// above it (bar-lower.js lowCam(28, .76)); the room beyond has its own eye-level camera
// (bar-eye-parts.js eyeCam, camera A set 1.6 m further back) with the eye line at y 350.

const TABLE_PITCH = 28
const TABLE_EYES = 0.76
// View A's distance back; the near edge of our table stays where view A had it.
const TABLE_BACK = 1.15
const TABLE_FAR_EDGE = 0.4
const NEAR_EDGE_Y = 1050
// The 0.8 m near edge spans 1380 px (x 110 to 1490), as in view A.
const NEAR_EDGE_FOCAL = 1380 / 0.8

/** bar-lower.js lowCam: a lower camera whose near table edge stays at y 1050. */
function lowCam(th: number, E: number): Projector {
  const t = (th * Math.PI) / 180
  const d = (TABLE_BACK - TABLE_FAR_EDGE) * Math.cos(t) + E * Math.sin(t)
  const unplaced = { th, E, ty: TABLE_BACK, F: Math.round(NEAR_EDGE_FOCAL * d), cy: 0 }
  const nearEdge = camera(unplaced)(0, -TABLE_FAR_EDGE, 0)[1]
  return camera({ ...unplaced, cy: Math.round(NEAR_EDGE_Y - nearEdge) })
}

export const TABLE_VIEW = lowCam(TABLE_PITCH, TABLE_EYES)
/** Where our table's far edge meets the room on screen. */
export const FAR_EDGE_Y = TABLE_VIEW(0, TABLE_FAR_EDGE, 0)[1]

/** The eye line: every seated head in the room has its centre on it (D132). */
export const EYE_LINE = 350
const ROOM = { th: 12, E: 0.42, ty: 2.6, F: 900 }
export const ROOM_VIEW = camera({
  ...ROOM,
  cy: EYE_LINE + ROOM.F * Math.tan((ROOM.th * Math.PI) / 180),
})

// Heights in metres from our table top, and the back wall's depth.
export const FLOOR = -0.75
export const SEAT = -0.3
export const CEILING = 2.4
export const BACK_WALL = 9

/** Pixels per metre at a spot in the room (bar-eye-parts.js ppm). */
export const ppm = (pr: Projector, X: number, Y: number): number => scaleAt(pr, X, Y)
