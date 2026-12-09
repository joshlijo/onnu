import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, pts, rough } from "../draw/paths"
import type { TemplePalette } from "./palettes"

// p3.js tmTower and tmGopuram: the thirteen-tier tower with its stone dome, and the small gopuram.

const TOWER_TIERS = 13
export const LIT_GLOW = "#ffcf6b"
const TIER_BASE_HEIGHT = 40

/** The tower: a stepped base, `TOWER_TIERS` tiers each pierced with niches, a dome and a finial. */
export function Tower(props: {
  cx: number
  baseY: number
  w0: number
  w1: number
  h: number
  p: TemplePalette
  night: boolean
  seed: number
}): ReactNode {
  const { cx, baseY, w0, w1, h, p, night, seed } = props
  const th = h / TOWER_TIERS
  const tiers: ReactNode[] = []
  for (let i = 0; i < TOWER_TIERS; i++) {
    const w = w0 - ((w0 - w1) * i) / (TOWER_TIERS - 1)
    const y = baseY - TIER_BASE_HEIGHT - i * th
    const wt = w - (w0 - w1) / (TOWER_TIERS - 1)
    const niches = Math.max(2, Math.floor(w / 42))
    tiers.push(
      <Fill
        key={`t${String(i)}`}
        d={rough(
          pts([cx - w / 2, y, cx + w / 2, y, cx + wt / 2, y - th, cx - wt / 2, y - th]),
          1.4,
          seed + i + 1
        )}
        fill={i % 2 ? p.stoneDark : p.stoneLight}
      />
    )
    for (let j = 0; j < niches; j++) {
      const nx = cx - w / 2 + ((j + 0.5) * w) / niches
      tiers.push(
        <Fill
          key={`n${String(i)}-${String(j)}`}
          d={rough(
            pts([
              nx - 6,
              y - th * 0.12,
              nx + 6,
              y - th * 0.12,
              nx + 6,
              y - th * 0.62,
              nx,
              y - th * 0.74,
              nx - 6,
              y - th * 0.62,
            ]),
            0.6,
            seed + 50 + i * 9 + j
          )}
          fill={p.dark}
          opacity={night ? 0.75 : 0.55}
        />
      )
    }
  }
  const top = baseY - TIER_BASE_HEIGHT - TOWER_TIERS * th
  return (
    <>
      <Fill
        d={rough(
          pts([
            cx - w0 * 0.78,
            baseY,
            cx + w0 * 0.78,
            baseY,
            cx + w0 * 0.72,
            baseY - TIER_BASE_HEIGHT,
            cx - w0 * 0.72,
            baseY - TIER_BASE_HEIGHT,
          ]),
          2,
          seed
        )}
        fill={p.base}
      />
      {tiers}
      <Fill d={blob(cx, top - 14, w1 * 0.62, w1 * 0.5, 1, seed + 80, 16)} fill={p.dome} />
      <Stroke
        d={`M${String(cx)} ${String(top - 60)}V${String(top - 96)}`}
        stroke={p.dark}
        width={5}
      />
      <Fill d={blob(cx, top - 100, 7, 10, 0.5, seed + 81)} fill={p.dome} />
    </>
  )
}

export type ArcadeShape = {
  from: number
  step: number
  until: number
  foot: number
  spring: number
  crown: number
  width: number
  mid: number
}

/** The row of arched niches along the wall (p3.js tmArcade; temple-tall-four.js templeArcade). */
export function Arcade({ p, shape }: { p: TemplePalette; shape: ArcadeShape }): ReactNode {
  const { from, step, until, foot, spring, crown, width, mid } = shape
  const arches: ReactNode[] = []
  for (let x = from; x < until; x += step)
    arches.push(
      <Fill
        key={x}
        d={rough(
          pts([x, foot, x, spring, x + mid, crown, x + width, spring, x + width, foot]),
          0.6,
          x
        )}
        fill={p.lit ? LIT_GLOW : p.dark}
        opacity={p.lit ? 0.34 : 0.42}
      />
    )
  return arches
}
