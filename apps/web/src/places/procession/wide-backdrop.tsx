import type { ReactNode } from "react"
import { Band, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts, rng, wob } from "../draw/paths"
import { Palm, Stars } from "../draw/scenery"
import type { ProcPalette } from "./palettes"

// The wide procession's sky, far palms and ground (proc4.js procSkyT, proc-parts.js farPalms, procGround).

const FAR_Y = 600
const GROUND_Y = 690

export function Sky({ c, night }: { c: ProcPalette; night: boolean }): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill={c.sky} />
      <Band
        points={pts([0, 240, 1600, 226, 1600, 700, 0, 700])}
        fill={c.sky2}
        seed={2}
        jitter={8}
      />
      <Band points={pts([0, 420, 1600, 410, 1600, 700, 0, 700])} fill={c.sky3} seed={3} />
      {c.sunAt === null || night ? (
        <>
          <Stars count={120} x={0} y={0} w={1600} h={420} seed={8} fill="#fff3d8" rMax={2.4} />
          <Fill d={blob(1240, 150, 40, 40, 0.8, 3, 18)} fill="#f3e6c4" />
          <Fill d={blob(1256, 140, 36, 36, 0.8, 4, 18)} fill={c.sky} />
          <Fill d={blob(1240, 150, 96, 96, 3, 5, 18)} fill="#f3e6c4" opacity={0.07} />
        </>
      ) : (
        <>
          <Fill
            d={blob(c.sunAt.x, c.sunAt.y, c.sunAt.r * 2.1, c.sunAt.r * 2.1, 4, 3, 18)}
            fill={c.halo}
            opacity={0.45}
          />
          <Fill d={blob(c.sunAt.x, c.sunAt.y + 2, c.sunAt.r, c.sunAt.r, 1, 4, 20)} fill={c.sun} />
        </>
      )}
    </>
  )
}

export function FarPalms({ c }: { c: ProcPalette }): ReactNode {
  const next = rng(21)
  const palms: ReactNode[] = []
  for (let x = -20; x < 1640; x += 90 + next() * 70) {
    const h = 130 + next() * 110
    const lean = (next() - 0.5) * 60
    palms.push(
      <Palm
        key={x}
        x={x}
        y={FAR_Y + 20}
        h={h}
        lean={lean}
        trunk={c.far}
        leaf={c.far}
        seed={21 + Math.floor(x)}
        scale={0.62}
      />
    )
  }
  const bushes: ReactNode[] = []
  for (let x = -40; x < 1680; x += 60 + next() * 50) {
    const rise = next() * 16
    const rx = 50 + next() * 40
    const ry = 30 + next() * 14
    bushes.push(
      <Fill
        key={x}
        d={blob(x, FAR_Y + 40 - rise, rx, ry, 4, 21 + Math.floor(x) + 900, 12)}
        fill={c.far2}
      />
    )
  }
  return (
    <>
      {palms}
      {bushes}
      <Band
        points={pts([0, FAR_Y + 40, 1600, FAR_Y + 36, 1600, FAR_Y + 90, 0, FAR_Y + 90])}
        fill={c.far2}
        seed={28}
        jitter={4}
      />
    </>
  )
}

export function Ground({ c }: { c: ProcPalette }): ReactNode {
  return (
    <>
      <Fill
        d={wob(pts([0, GROUND_Y, 800, GROUND_Y - 6, 1600, GROUND_Y, 1600, 900, 0, 900]), 4, 22)}
        fill={c.ground}
      />
      <Band
        points={pts([0, GROUND_Y + 90, 1600, GROUND_Y + 80, 1600, 900, 0, 900])}
        fill={c.ground2}
        seed={23}
      />
      <Stroke
        d={marks(0, GROUND_Y + 10, 1600, 900 - GROUND_Y, 60, 24, 60, 0, 0.04)}
        stroke={c.dust}
        width={3}
        opacity={0.5}
      />
    </>
  )
}
