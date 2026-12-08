import type { ReactNode } from "react"
import { Band, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts, rng, wob } from "../draw/paths"
import { Palm, Stars } from "../draw/scenery"
import { TALL_HEIGHT, TALL_WIDTH } from "../filter-coffee/tall-shared"
import type { TimeBand } from "../time-band"
import type { ProcPalette } from "./palettes"

// The tall procession's sky, far palms and ground (procession-tall-four.js).

export const HORIZON = 458
const SUNS: Record<TimeBand, { x: number; y: number; r: number }> = {
  morning: { x: 300, y: 340, r: 40 },
  day: { x: 70, y: 96, r: 34 },
  evening: { x: 296, y: 372, r: 58 },
  night: { x: 0, y: 0, r: 0 },
}

export function Sky({ c, band }: { c: ProcPalette; band: TimeBand }): ReactNode {
  const { x, y, r } = SUNS[band]
  return (
    <>
      <rect width={TALL_WIDTH} height={TALL_HEIGHT} fill={c.sky} />
      <Band
        points={pts([-20, 120, 410, 110, 410, HORIZON, -20, HORIZON])}
        fill={c.sky2}
        seed={2}
        jitter={8}
      />
      <Band points={pts([-20, 250, 410, 242, 410, HORIZON, -20, HORIZON])} fill={c.sky3} seed={3} />
      {band === "night" ? (
        <>
          <Stars count={60} x={0} y={0} w={390} h={300} seed={8} fill="#fff3d8" rMax={2} />
          <Fill d={blob(300, 100, 20, 20, 0.7, 3, 16)} fill="#f3e6c4" />
          <Fill d={blob(308, 94, 18, 18, 0.7, 4, 16)} fill={c.sky} />
          <Fill d={blob(300, 100, 48, 48, 3, 5, 16)} fill="#f3e6c4" opacity={0.07} />
        </>
      ) : (
        <>
          <Fill d={blob(x, y, r * 2.1, r * 2.1, 3, 3, 18)} fill={c.halo} opacity={0.45} />
          <Fill d={blob(x, y + 1, r, r, 0.8, 4, 20)} fill={c.sun} />
        </>
      )}
    </>
  )
}

export function FarPalms({ c }: { c: ProcPalette }): ReactNode {
  const next = rng(21)
  const palms: ReactNode[] = []
  for (let x = -10; x < 410; x += 40 + next() * 30) {
    const h = 60 + next() * 50
    const lean = (next() - 0.5) * 30
    palms.push(
      <Palm
        key={x}
        x={x}
        y={HORIZON + 14}
        h={h}
        lean={lean}
        trunk={c.far}
        leaf={c.far}
        seed={21 + Math.floor(x)}
        scale={0.3}
      />
    )
  }
  const bushes: ReactNode[] = []
  for (let x = -10; x < 420; x += 30 + next() * 30) {
    const rise = next() * 8
    const rx = 26 + next() * 20
    const ry = 14 + next() * 7
    bushes.push(
      <Fill
        key={x}
        d={blob(x, HORIZON + 14 - rise, rx, ry, 3, 921 + Math.floor(x), 12)}
        fill={c.far2}
      />
    )
  }
  return (
    <>
      {palms}
      {bushes}
      <Band
        points={pts([-20, HORIZON + 14, 410, HORIZON + 12, 410, HORIZON + 40, -20, HORIZON + 40])}
        fill={c.far2}
        seed={28}
        jitter={3}
      />
    </>
  )
}

export function Ground({ c }: { c: ProcPalette }): ReactNode {
  return (
    <>
      <Fill
        d={wob(
          pts([-20, HORIZON + 8, 200, HORIZON + 4, 410, HORIZON + 8, 410, 860, -20, 860]),
          3,
          22
        )}
        fill={c.ground}
      />
      <Band
        points={pts([-20, 580, 410, 572, 410, 860, -20, 860])}
        fill={c.ground2}
        seed={23}
        jitter={5}
      />
      <Stroke
        d={marks(0, HORIZON + 20, 390, 380, 40, 24, 40, 0, 0.04)}
        stroke={c.dust}
        width={3}
        opacity={0.5}
      />
    </>
  )
}
