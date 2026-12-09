import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { pts, rough, wob } from "../draw/paths"
import type { TemplePalette } from "./palettes"
import { LIT_GLOW } from "./tower"

// p3.js tmGopuram: the small gopuram beside the tower.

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
