import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, pts, rough, wob } from "../draw/paths"
import { FACE_DARK, HAIR_LIGHT, shade, SHOE, type Hair, type Look } from "./figure-parts"
import { BAR } from "./palette"
import { HAIR } from "./people"

// figures.js sideFigure in the simple-faces style (D133): someone side-on on an iron chair, facing
// right, a forearm along the table to their glass.

const IRON = BAR.iron
const PROFILE = pts([
  -22, -190, -19, -205, -8, -213, 6, -212, 16, -204, 20, -194, 21, -188, 19, -183, 26, -174, 21,
  -170, 22, -166, 20, -163, 21, -160, 18, -157, 19, -153, 13, -150, 2, -153, -7, -158, -15, -166,
  -21, -176,
])
const HAIR_SIDE: Record<Hair, readonly number[]> = {
  short: [
    -24, -178, -24, -196, -14, -212, 2, -217, 15, -211, 21, -200, 14, -200, 4, -203, -2, -199, -8,
    -193, -12, -183, -14, -171, -20, -168,
  ],
  long: [
    21, -197, 14, -210, 0, -218, -16, -212, -26, -196, -29, -174, -31, -148, -33, -122, -24, -114,
    -16, -126, -12, -148, -8, -168, -3, -186, 5, -196, 14, -200,
  ],
  bun: [
    -24, -180, -24, -198, -12, -212, 4, -216, 16, -209, 21, -199, 12, -201, 2, -200, -6, -192, -10,
    -180, -16, -168, -22, -170,
  ],
}
const LONG_HAIR_LIGHT = "M-20 -196C-24 -170 -26 -150 -28 -126M-12 -206C-18 -190 -18 -170 -20 -150"
const SHORT_HAIR_LIGHT = "M-16 -204C-10 -210 4 -212 12 -206"

function ChairSide({ seed }: { seed: number }): ReactNode {
  return (
    <>
      <Stroke d="M-30 4L-40 108M24 4L30 108M-34 56H26" stroke={IRON} width={4} />
      <Stroke d="M-30 4L-38 -96" stroke={IRON} width={5} />
      <Fill
        d={rough(pts([-46, -98, -34, -98, -34, -90, -46, -90]), 0.4, seed, true, 200)}
        fill={IRON}
      />
      <Fill
        d={rough(pts([-44, -64, -34, -64, -34, -58, -44, -58]), 0.4, seed + 1, true, 200)}
        fill={IRON}
      />
      <Fill
        d={rough(pts([-36, -2, 30, -2, 30, 5, -36, 5]), 0.4, seed + 2, true, 200)}
        fill={IRON}
      />
    </>
  )
}

/** Thigh forward, knee, shin to the floor, shoe. */
function LegsSide({ trousers, seed }: { trousers: string; seed: number }): ReactNode {
  return (
    <>
      <Fill
        d={rough(pts([-22, -16, 58, -16, 66, -8, 68, 8, -18, 10]), 0.6, seed, true, 200)}
        fill={trousers}
      />
      <Fill d={blob(62, -2, 11, 12, 0.4, seed + 1)} fill={trousers} />
      <Fill
        d={rough(pts([52, 0, 72, 0, 70, 100, 56, 100]), 0.5, seed + 2, true, 200)}
        fill={shade(trousers, 0.15)}
      />
      <Fill d={wob(pts([52, 98, 74, 96, 90, 104, 88, 110, 52, 110]), 0.4, seed + 3)} fill={SHOE} />
    </>
  )
}

export function SideFigure({ look, seed }: { look: Look; seed: number }): ReactNode {
  const { skin, shirt, hair } = look
  const chest = look.woman === true ? 27 : 22
  const torso = pts([
    -14,
    -150,
    -25,
    -140,
    -31,
    -114,
    -30,
    -70,
    -27,
    -30,
    -22,
    -6,
    -6,
    8,
    16,
    4,
    18,
    -24,
    19,
    -62,
    chest,
    -100,
    21,
    -128,
    12,
    -146,
    2,
    -152,
  ])
  const back = pts([
    -25, -138, -31, -112, -30, -70, -27, -30, -22, -6, -15, -6, -20, -60, -20, -118,
  ])
  return (
    <>
      <ChairSide seed={seed} />
      <LegsSide trousers={look.trousers} seed={seed + 10} />
      <Fill d={wob(torso, 0.8, seed + 20)} fill={shirt} />
      <Fill d={wob(back, 0.6, seed + 21)} fill={shade(shirt, 0.22)} />
      <Stroke d="M4 -96C8 -70 10 -40 8 -14" stroke={shade(shirt, 0.2)} width={1.6} opacity={0.7} />
      <Fill
        d={rough(pts([-11, -162, 8, -160, 11, -140, -13, -140]), 0.4, seed + 22, true, 200)}
        fill={shade(skin, 0.18)}
      />
      <Fill d={wob(PROFILE, 0.5, seed + 23)} fill={skin} />
      <Fill
        d={wob(pts([2, -153, 13, -150, 19, -153, 12, -156, 0, -160]), 0.3, seed + 24)}
        fill={shade(skin, 0.16)}
      />
      <Fill
        d={wob(pts([4, -152, 12, -146, 9, -138, 0, -145]), 0.4, seed + 25)}
        fill={shade(shirt, -0.18)}
      />
      {hair === "long" ? null : (
        <>
          <Fill d={blob(-7, -181, 3.6, 6, 0.3, seed + 26)} fill={skin} />
          <Stroke d="M-5 -185C-9 -186 -9 -178 -6 -177" stroke={shade(skin, 0.3)} width={1.3} />
        </>
      )}
      <Fill d={wob(pts(HAIR_SIDE[hair]), 0.6, seed + 27)} fill={HAIR} />
      {hair === "bun" ? <Fill d={blob(-24, -206, 11, 11, 0.6, seed + 28)} fill={HAIR} /> : null}
      <Stroke
        d={hair === "long" ? LONG_HAIR_LIGHT : SHORT_HAIR_LIGHT}
        stroke={HAIR_LIGHT}
        width={1.6}
        opacity={0.8}
      />
      <Fill d={blob(13, -186, 2.1, 2.6, 0.2, seed + 29)} fill={FACE_DARK} />
      <Stroke d="M8 -194C12 -196 16 -196 19 -193" stroke={HAIR} width={2} />
      <Stroke d="M16 -162.5L20.5 -162" stroke={shade(skin, 0.4)} width={1.6} />
      <Stroke d="M-4 -130L6 -80" stroke={shirt} width={20} />
      <Stroke d="M6 -80L68 -92" stroke={look.shortSleeves === true ? skin : shirt} width={14} />
      {look.shortSleeves === true ? null : (
        <Stroke d="M60 -91L68 -92" stroke={shade(shirt, 0.25)} width={15} />
      )}
    </>
  )
}
