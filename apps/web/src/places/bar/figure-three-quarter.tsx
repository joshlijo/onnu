import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, pts, rough, wob } from "../draw/paths"
import { FACE_DARK, HAIR_LIGHT, shade, SHOE, type Look } from "./figure-parts"
import { BAR } from "./palette"
import { HAIR } from "./people"

// figures.js threeQFigure in the simple-faces style (D133): turned towards our right, the face
// showing, the far arm in the lap and the near arm out to the glass on the table.

const IRON = BAR.iron
const LONG_BACK = pts([
  -28, -196, -20, -218, 2, -224, 22, -212, 28, -190, 30, -150, 18, -138, -24, -138, -32, -160,
])
const LONG_TOP = pts([
  -22, -188, -18, -212, 0, -220, 18, -213, 24, -198, 16, -201, 8, -208, 0, -201, -10, -196, -17,
  -184, -19, -168,
])
const SHORT_TOP = pts([
  -21, -188, -18, -208, -4, -218, 12, -216, 22, -204, 22, -196, 14, -200, 2, -201, -10, -198, -16,
  -190,
])
const LONG_SIDE = pts([19, -202, 25, -186, 25, -158, 21, -146, 18, -164, 18, -186])
const TORSO = pts([
  -10, -152, -38, -144, -48, -124, -46, -90, -40, -40, -36, -4, 34, -8, 36, -50, 38, -96, 42, -126,
  30, -144, 10, -152,
])
const TORSO_SHADOW = pts([
  -38, -144, -48, -124, -46, -90, -40, -40, -36, -4, -26, -6, -32, -60, -36, -118,
])
const FACE = pts([
  -19, -196, -12, -212, 4, -215, 16, -208, 21, -195, 22, -182, 18, -168, 10, -160, 2, -158, -8,
  -162, -16, -172, -20, -184,
])
const LAP = pts([-36, -8, 34, -10, 54, 0, 56, 16, 30, 24, -24, 22, -38, 10])
const KNEES = [
  [10, 22],
  [38, 20],
] as const

export function ThreeQuarterFigure({ look, seed }: { look: Look; seed: number }): ReactNode {
  const { skin, shirt, trousers } = look
  const long = look.hair === "long"
  const forearm = look.shortSleeves === true ? skin : shirt
  return (
    <>
      <Stroke d="M-40 0L-46 -94M-40 4L-46 108M40 4L44 108" stroke={IRON} width={4.5} />
      <Fill
        d={rough(pts([-50, -98, -38, -98, -38, -90, -50, -90]), 0.4, seed, true, 200)}
        fill={IRON}
      />
      {KNEES.map(([x, y], i) => (
        <g key={x}>
          <Fill
            d={rough(
              pts([x - 8, y, x + 8, y, x + 6, 104, x - 6, 104]),
              0.5,
              seed + 2 + i,
              true,
              200
            )}
            fill={shade(trousers, 0.15)}
          />
          <Fill
            d={wob(pts([x - 10, 102, x + 8, 100, x + 14, 108, x - 10, 110]), 0.3, seed + 4 + i)}
            fill={SHOE}
          />
        </g>
      ))}
      <Fill d={wob(LAP, 0.6, seed + 6)} fill={trousers} />
      <Fill d={blob(46, 14, 10, 10, 0.4, seed + 7)} fill={trousers} />
      <Fill d={blob(18, 20, 10, 9, 0.4, seed + 8)} fill={trousers} />
      {long ? <Fill d={wob(LONG_BACK, 0.6, seed + 9)} fill={HAIR} /> : null}
      <Fill d={wob(TORSO, 0.8, seed + 10)} fill={shirt} />
      <Fill d={wob(TORSO_SHADOW, 0.6, seed + 11)} fill={shade(shirt, 0.22)} />
      <Fill
        d={rough(pts([-8, -166, 12, -166, 14, -146, 4, -134, -6, -146]), 0.4, seed + 12, true, 200)}
        fill={shade(skin, 0.16)}
      />
      <Fill d={wob(FACE, 0.5, seed + 13)} fill={skin} />
      <Stroke d="M12 -192L16 -177L11 -175" stroke={shade(skin, 0.25)} width={1.8} />
      <Fill
        d={wob(pts([-16, -172, -8, -162, 2, -158, -4, -166, -14, -178]), 0.3, seed + 14)}
        fill={shade(skin, 0.12)}
      />
      {long ? null : <Fill d={blob(-19, -184, 3.4, 6, 0.3, seed + 15)} fill={skin} />}
      <Fill d={wob(long ? LONG_TOP : SHORT_TOP, 0.5, seed + 16)} fill={HAIR} />
      {long ? <Fill d={wob(LONG_SIDE, 0.4, seed + 17)} fill={HAIR} /> : null}
      <Stroke d="M-12 -206C-4 -212 6 -212 14 -206" stroke={HAIR_LIGHT} width={1.6} opacity={0.8} />
      <Fill d={blob(-2, -187, 2, 2.4, 0.2, seed + 18)} fill={FACE_DARK} />
      <Fill d={blob(13, -187, 2, 2.4, 0.2, seed + 19)} fill={FACE_DARK} />
      <Stroke
        d="M-7 -194C-4 -196 0 -196 2 -194M9 -194C12 -196 15 -196 17 -194"
        stroke={HAIR}
        width={1.8}
      />
      <Stroke d="M2 -169C6 -166 10 -166 13 -169" stroke={shade(skin, 0.4)} width={1.6} />
      <Stroke d="M-42 -122L-42 -70" stroke={shirt} width={18} />
      <Stroke d="M-42 -70L2 -12" stroke={forearm} width={13} />
      <Fill d={blob(8, -8, 8, 6, 0.4, seed + 20)} fill={skin} />
      <Stroke d="M36 -122L50 -80" stroke={shirt} width={18} />
      <Stroke d="M50 -80L88 -92" stroke={forearm} width={13} />
    </>
  )
}
