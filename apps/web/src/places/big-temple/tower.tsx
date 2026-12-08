import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, pts, rough, wob } from "../draw/paths"
import type { TemplePalette } from "./palettes"

// p3.js tmTower and tmGopuram: the thirteen-tier tower with its stone dome, and the small gopuram.

const TOWER_TIERS = 13
const LIT_GLOW = "#ffcf6b"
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

const GOPURAM_X = 330
const GOPURAM_BASE = 700
const GOPURAM_TIERS = 5
const GOPURAM_WIDTH = 232
const GOPURAM_TIER_HEIGHT = 38

/** The gopuram at its wide-scene place (x 330, base 700); the tall scene scales and moves it. */
export function Gopuram({ p }: { p: TemplePalette }): ReactNode {
  const cx = GOPURAM_X
  const by = GOPURAM_BASE
  const night = p.lit
  const parts: ReactNode[] = []
  for (let i = 0; i < GOPURAM_TIERS; i++) {
    const w = GOPURAM_WIDTH - i * 16
    const y = by - 26 - i * GOPURAM_TIER_HEIGHT
    parts.push(
      <Fill
        key={`t${String(i)}`}
        d={rough(
          pts([cx - w / 2, y, cx + w / 2, y, cx + w / 2, y - 38, cx - w / 2, y - 38]),
          1.2,
          61 + i
        )}
        fill={i % 2 ? p.stoneDark : p.stoneLight}
      />,
      <Fill
        key={`c${String(i)}`}
        d={rough(
          pts([
            cx - w / 2 - 5,
            y - 34,
            cx + w / 2 + 5,
            y - 34,
            cx + w / 2 + 5,
            y - 40,
            cx - w / 2 - 5,
            y - 40,
          ]),
          0.8,
          70 + i
        )}
        fill={p.base}
      />
    )
    const niches = Math.floor(w / 26)
    for (let j = 0; j < niches; j++) {
      const nx = cx - w / 2 + ((j + 0.5) * w) / niches
      parts.push(
        <Fill
          key={`n${String(i)}-${String(j)}`}
          d={rough(
            pts([nx - 5, y - 6, nx + 5, y - 6, nx + 5, y - 28, nx, y - 33, nx - 5, y - 28]),
            0.5,
            80 + i * 9 + j
          )}
          fill={p.dark}
          opacity={night ? 0.75 : 0.55}
        />
      )
    }
  }
  const ty = by - 26 - GOPURAM_TIERS * GOPURAM_TIER_HEIGHT
  const w = GOPURAM_WIDTH - GOPURAM_TIERS * 16
  return (
    <>
      <Fill
        d={rough(pts([cx - 130, by, cx + 130, by, cx + 130, by - 26, cx - 130, by - 26]), 1.2, 60)}
        fill={p.base}
      />
      {parts}
      <Fill
        d={wob(
          pts([
            cx - w / 2 + 4,
            ty,
            cx - w / 2 + 14,
            ty - 26,
            cx - w / 4,
            ty - 44,
            cx,
            ty - 48,
            cx + w / 4,
            ty - 44,
            cx + w / 2 - 14,
            ty - 26,
            cx + w / 2 - 4,
            ty,
          ]),
          1.2,
          90
        )}
        fill={p.stoneLight}
      />
      <Stroke
        d={`M${String(cx - w / 2 + 16)} ${String(ty - 22)}Q${String(cx)} ${String(ty - 52)} ${String(cx + w / 2 - 16)} ${String(ty - 22)}`}
        stroke={p.dark}
        width={3}
        opacity={0.45}
      />
      {Array.from({ length: 7 }, (_, j) => {
        const fx = cx - w / 2 + 16 + (j * (w - 32)) / 6
        return (
          <Fill
            key={`f${String(j)}`}
            d={wob(pts([fx - 4, ty - 40, fx, ty - 60, fx + 4, ty - 40]), 0.4, 100 + j)}
            fill={p.dome}
          />
        )
      })}
      <Fill
        d={rough(
          pts([cx - 24, by, cx - 24, by - 52, cx, by - 74, cx + 24, by - 52, cx + 24, by]),
          1,
          61
        )}
        fill={night ? LIT_GLOW : p.dark}
        opacity={night ? 0.55 : 0.8}
      />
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
