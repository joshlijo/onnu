import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, pts, rough, wob } from "../draw/paths"
import { HAIR_LIGHT, shade, SHOE, type Look } from "./figure-parts"
import { BAR } from "./palette"
import { HAIR } from "./people"

// figures.js backFigure in the simple-faces style (D133): from behind, the back of the head,
// ears, nape and wide shoulders, the chair's slatted back in front of the body.

const IRON = BAR.iron
const BODY = pts([
  -20, -148, -48, -134, -53, -110, -47, -60, -41, -6, 41, -6, 47, -60, 53, -110, 48, -134, 20, -148,
])
const SHOULDERS = pts([
  -20, -148, -48, -134, -40, -130, -10, -142, 10, -142, 40, -130, 48, -134, 20, -148,
])
const BUN_HAIR = pts([
  -21, -180, -20, -204, -8, -216, 8, -216, 20, -204, 21, -180, 16, -166, 6, -163, -6, -163, -16,
  -166,
])
const SHORT_HAIR = pts([
  -21, -184, -20, -206, -8, -217, 8, -217, 20, -206, 21, -184, 17, -172, 8, -168, -8, -168, -17,
  -172,
])
const CHAIR_TOP = pts([-42, -98, 0, -104, 42, -98, 42, -88, 0, -94, -42, -88])

export function BackFigure({ look, seed }: { look: Look; seed: number }): ReactNode {
  const { skin, shirt } = look
  const dark = shade(shirt, 0.18)
  const bun = look.hair === "bun"
  return (
    <>
      <Stroke d="M-26 6L-22 100M26 6L22 100" stroke={IRON} width={3.5} />
      {[-18, 18].map((x, i) => (
        <Fill
          key={x}
          d={wob(pts([x - 8, 96, x + 8, 96, x + 9, 106, x - 9, 106]), 0.3, seed + i)}
          fill={SHOE}
        />
      ))}
      <Fill
        d={rough(pts([-38, -8, 38, -8, 36, 14, -36, 14]), 0.5, seed + 2, true, 200)}
        fill={look.trousers}
      />
      <Stroke d="M48 -124L58 -82" stroke={dark} width={19} />
      <Stroke d="M-48 -124L-52 -60" stroke={dark} width={18} />
      <Fill d={wob(BODY, 0.8, seed + 4)} fill={dark} />
      <Stroke
        d="M0 -140V-20M-28 -128C-20 -120 -12 -118 -4 -120"
        stroke={shade(shirt, 0.32)}
        width={1.6}
        opacity={0.6}
      />
      <Fill d={wob(SHOULDERS, 0.4, seed + 5)} fill={shade(shirt, -0.12)} />
      <Fill
        d={rough(pts([-10, -168, 10, -168, 12, -144, -12, -144]), 0.4, seed + 6, true, 200)}
        fill={shade(skin, 0.12)}
      />
      <Fill d={blob(-20, -184, 4.5, 7.5, 0.3, seed + 7)} fill={shade(skin, 0.08)} />
      <Fill d={blob(20, -184, 4.5, 7.5, 0.3, seed + 8)} fill={shade(skin, 0.08)} />
      <Fill d={blob(0, -188, 20, 26, 0.4, seed + 9)} fill={skin} />
      <Fill d={wob(bun ? BUN_HAIR : SHORT_HAIR, 0.5, seed + 10)} fill={HAIR} />
      {bun ? (
        <>
          <Fill d={blob(0, -218, 12, 10, 0.5, seed + 11)} fill={HAIR} />
          <Stroke
            d="M-8 -222C-2 -226 4 -226 9 -221M-14 -200C-6 -192 6 -192 14 -200"
            stroke={HAIR_LIGHT}
            width={1.6}
            opacity={0.8}
          />
        </>
      ) : (
        <Stroke
          d="M-14 -206C-6 -212 6 -212 14 -206M-16 -190C-8 -184 8 -184 16 -190"
          stroke={HAIR_LIGHT}
          width={1.6}
          opacity={0.7}
        />
      )}
      <Stroke d="M-34 8L-37 -92M34 8L37 -92M-40 8L-46 108M40 8L46 108" stroke={IRON} width={4.5} />
      <Fill d={wob(CHAIR_TOP, 0.4, seed + 12)} fill={IRON} />
      <Stroke d="M-36 -62H36M-35 -32H35" stroke={IRON} width={3.4} />
      <Fill d={rough(pts([-42, 0, 42, 0, 42, 8, -42, 8]), 0.4, seed + 13, true, 200)} fill={IRON} />
    </>
  )
}
