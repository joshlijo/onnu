import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, pts, rough } from "../draw/paths"
import { BAR } from "./palette"

// figures.js: the pieces the close neighbours share, in the figure sheet's own units (about
// 2.4 to a centimetre), origin at the middle of the seat, facing right.

export const HAIR_LIGHT = "#3e2c26"
export const SHOE = "#1a1210"
export const FACE_DARK = "#1a1210"

export type Hair = "short" | "long" | "bun"
/** How one neighbour looks. */
export type Look = {
  skin: string
  shirt: string
  trousers: string
  hair: Hair
  woman?: boolean
  shortSleeves?: boolean
}
export type DrinkKind = "beer" | "soda" | "rum"

const channels = (hex: string): number[] => {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

/** A colour darkened by k (0..1), or lightened when k is below 0. */
export function shade(hex: string, k: number): string {
  const out = channels(hex).map((v) => Math.round(k > 0 ? v * (1 - k) : v + (255 - v) * -k))
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`
}

/** A glass standing on the neighbours' table top, its base at y. */
export function Drink({
  kind,
  x,
  y,
  seed,
}: {
  kind: DrinkKind
  x: number
  y: number
  seed: number
}): ReactNode {
  if (kind === "beer")
    return (
      <>
        <Fill
          d={rough(
            pts([x - 14, y - 40, x + 14, y - 40, x + 13, y, x - 13, y]),
            0.5,
            seed,
            true,
            200
          )}
          fill="#e0a030"
        />
        <Fill d={blob(x, y - 40, 14.5, 4, 0.3, seed + 1)} fill="#fff4dc" />
        <Stroke
          d={path`M${x + 14} ${y - 32}C${x + 26} ${y - 30} ${x + 26} ${y - 10} ${x + 13} ${y - 8}`}
          stroke="#f6e6c0"
          width={3.4}
          opacity={0.8}
        />
        <Stroke d={path`M${x - 9} ${y - 34}V${y - 6}`} stroke="#fff4dc" width={2} opacity={0.45} />
      </>
    )
  if (kind === "soda")
    return (
      <>
        <Fill
          d={rough(pts([x - 9, y - 50, x + 9, y - 50, x + 8, y, x - 8, y]), 0.4, seed, true, 200)}
          fill="#e6eec0"
        />
        <Fill d={blob(x, y - 50, 9, 2.6, 0.2, seed + 1)} fill="#f6fae6" />
        <Stroke d={path`M${x + 2} ${y - 48}L${x + 9} ${y - 66}`} stroke="#d23a3a" width={2.4} />
        <Stroke d={path`M${x - 5} ${y - 44}V${y - 6}`} stroke="#ffffff" width={1.6} opacity={0.5} />
      </>
    )
  return (
    <>
      <Fill
        d={rough(pts([x - 12, y - 24, x + 12, y - 24, x + 11, y, x - 11, y]), 0.4, seed, true, 200)}
        fill="#6e2c12"
      />
      <Fill
        d={rough(
          pts([x - 8, y - 22, x, y - 23, x, y - 15, x - 8, y - 14]),
          0.3,
          seed + 1,
          true,
          200
        )}
        fill="#c8a070"
        opacity={0.55}
      />
      <Fill d={blob(x, y - 24, 12, 3, 0.2, seed + 2)} fill="#c8a070" />
      <Stroke d={path`M${x - 8} ${y - 20}V${y - 4}`} stroke="#ffffff" width={1.4} opacity={0.35} />
    </>
  )
}

/** A hand closed round a glass: the palm and a thumb line. */
export function Hand({
  x,
  y,
  skin,
  seed,
}: {
  x: number
  y: number
  skin: string
  seed: number
}): ReactNode {
  return (
    <>
      <Fill d={blob(x, y, 8, 9, 0.5, seed)} fill={skin} />
      <Stroke
        d={path`M${x - 4} ${y - 5}L${x + 5} ${y - 7}`}
        stroke={shade(skin, 0.3)}
        width={1.4}
      />
    </>
  )
}

/** A marble table seen from the side at eye level: a thin lit top, the slab's edge, an iron stem. */
export function SideTable({ x0, x1, seed }: { x0: number; x1: number; seed: number }): ReactNode {
  const cx = (x0 + x1) / 2
  return (
    <>
      <Stroke d={path`M${cx} -64V106M${cx - 34} 108H${cx + 34}`} stroke={BAR.iron} width={6} />
      <Fill
        d={rough(pts([x0, -80, x1, -80, x1 + 2, -74, x0 - 2, -74]), 0.6, seed, true, 200)}
        fill={BAR.marble}
      />
      <Fill
        d={rough(
          pts([x0 - 2, -74, x1 + 2, -74, x1 + 2, -66, x0 - 2, -66]),
          0.5,
          seed + 1,
          true,
          200
        )}
        fill={BAR.marbleSh}
      />
    </>
  )
}
