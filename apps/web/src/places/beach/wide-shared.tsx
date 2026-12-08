import type { ReactNode } from "react"
import { Band, Fill, Stroke } from "../draw/paint"
import { marks, pts, rough } from "../draw/paths"

// What the four wide scenes share: the painted wall behind the window, the sea's layers, the
// ledge's edge (a.js, a2.js).

export const WIDE_WIDTH = 1600
export const WIDE_HEIGHT = 900
const SEA_BOTTOM = 700
/** The two layers the night keeps; the others add a third nearer one. */
const NEAR_LAYER = 505
const NIGHT_NEAR_LAYER = 520

/** The wall around the window: a flat colour and dry-brush streaks. */
export function Wall(props: { fill: string; streak: string; opacity: number }): ReactNode {
  return (
    <>
      <rect width={WIDE_WIDTH} height={WIDE_HEIGHT} fill={props.fill} />
      <Stroke
        d={marks(0, 0, 1600, 900, 110, 11, 60, -0.15, 0.4)}
        stroke={props.streak}
        width={5}
        opacity={props.opacity}
      />
    </>
  )
}

/** The sea in layers, far to near; the night has two. */
export function SeaLayers({ colours }: { colours: readonly string[] }): ReactNode {
  const [far, mid, near] = colours
  if (far === undefined || mid === undefined) return null
  const night = near === undefined
  const midTop = night ? NIGHT_NEAR_LAYER : NEAR_LAYER
  return (
    <>
      <Band
        points={pts([60, 432, 600, 426, 1000, 434, 1600, 428, 1600, SEA_BOTTOM, 60, SEA_BOTTOM])}
        fill={far}
        seed={7}
        jitter={4}
      />
      <Band
        points={pts([
          60,
          midTop,
          700,
          midTop - 7,
          1600,
          midTop + 3,
          1600,
          SEA_BOTTOM,
          60,
          SEA_BOTTOM,
        ])}
        fill={mid}
        seed={43}
        jitter={5}
      />
      {near === undefined ? null : (
        <Band
          points={pts([60, 575, 800, 568, 1600, 578, 1600, SEA_BOTTOM, 60, SEA_BOTTOM])}
          fill={near}
          seed={44}
          jitter={5}
        />
      )}
    </>
  )
}

/** The ledge's two faces and the wall under it, as the morning and the night draw them. */
export function LedgeEdge(props: { face: string; top: string }): ReactNode {
  return (
    <>
      <Fill d={rough(pts([0, 642, 1600, 636, 1600, 716, 0, 722]), 2, 12)} fill={props.face} />
      <Fill d={rough(pts([0, 636, 1600, 630, 1600, 652, 0, 658]), 2, 13)} fill={props.top} />
    </>
  )
}

/** The shore wave line of the wide scenes, 11 crests from x 470. */
export const WIDE_WAVE = `M470 612q40 -12 80 0${"t80 0".repeat(10)}`
/** The pair and the wave stand 20 to the left of where a.js draws them (the jasmine side). */
export const VESSELS_SHIFT = "translate(-20,0)"
