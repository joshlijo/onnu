import type { ReactNode } from "react"
import { Fill, Stroke, path } from "../draw/paint"
import { blob, f, marks, pts, rough, wob } from "../draw/paths"
import type { ProcPalette } from "./palettes"

// The temple gate and the lamp tower (proc-parts.js keralaGate, lampTower).

const ROOF_CURL = 20
const TOWER_TIERS = 7

function Roof(props: {
  x: number
  w: number
  yy: number
  h: number
  seed: number
  s: number
  c: ProcPalette
}): ReactNode {
  const { x, w, yy, h, seed, s, c } = props
  return (
    <>
      <Fill
        d={wob(
          pts([
            x - w * s - ROOF_CURL * s,
            yy + 6 * s,
            x - w * s,
            yy,
            x - w * s * 0.55,
            yy - h * s,
            x,
            yy - h * s * 1.25,
            x + w * s * 0.55,
            yy - h * s,
            x + w * s,
            yy,
            x + w * s + ROOF_CURL * s,
            yy + 6 * s,
            x + w * s,
            yy + 14 * s,
            x - w * s,
            yy + 14 * s,
          ]),
          1.5 * s,
          seed
        )}
        fill={c.roof}
      />
      <Stroke
        d={marks(x - w * s, yy - h * s, w * 2 * s, h * s, 22, seed + 3, 14 * s, Math.PI / 2.4, 0.2)}
        stroke={c.roofD}
        width={3 * s}
        opacity={0.6}
      />
    </>
  )
}

/** The temple gate: white walls, two tiers of sloping tiled roofs with curled eaves, a wooden door. */
export function Gate(props: {
  x: number
  y: number
  s: number
  seed: number
  lit: boolean
  c: ProcPalette
}): ReactNode {
  const { x, y, s, seed, lit, c } = props
  return (
    <>
      <Fill
        d={rough(
          pts([x - 150 * s, y, x + 150 * s, y, x + 150 * s, y - 130 * s, x - 150 * s, y - 130 * s]),
          1.5 * s,
          seed
        )}
        fill={c.wallG}
      />
      <Fill
        d={rough(
          pts([x - 150 * s, y - 10 * s, x + 150 * s, y - 10 * s, x + 150 * s, y, x - 150 * s, y]),
          s,
          seed + 1
        )}
        fill={c.wallS}
      />
      <Fill
        d={rough(
          pts([
            x - 40 * s,
            y,
            x - 40 * s,
            y - 96 * s,
            x,
            y - 114 * s,
            x + 40 * s,
            y - 96 * s,
            x + 40 * s,
            y,
          ]),
          s,
          seed + 2
        )}
        fill={lit ? c.lamp : c.wood}
        opacity={lit ? 0.85 : undefined}
      />
      <Roof x={x} w={180} yy={y - 130} h={60} seed={seed + 3} s={s} c={c} />
      <Fill
        d={rough(
          pts([
            x - 100 * s,
            y - 190 * s,
            x + 100 * s,
            y - 190 * s,
            x + 100 * s,
            y - 238 * s,
            x - 100 * s,
            y - 238 * s,
          ]),
          s,
          seed + 4
        )}
        fill={c.wallS}
      />
      <Roof x={x} w={120} yy={y - 238} h={52} seed={seed + 5} s={s} c={c} />
      <Fill d={blob(x, y - 312 * s, 8 * s, 12 * s, 0.4 * s, seed + 6)} fill={c.brass} />
      <Stroke
        d={path`M${x - 170 * s} ${y - 128 * s}q-10 -10 -4 -22M${x + 170 * s} ${y - 128 * s}q10 -10 4 -22`}
        stroke={c.roofD}
        width={5 * s}
      />
    </>
  )
}

/** Deepastambham: a tiered brass lamp tower; lit at dusk, a third of its lamps twinkle. */
export function LampTower(props: {
  x: number
  y: number
  s: number
  lit: boolean
  seed: number
  c: ProcPalette
}): ReactNode {
  const { x, y, s, lit, seed, c } = props
  const tiers: ReactNode[] = []
  for (let i = 0; i < TOWER_TIERS; i++) {
    const yy = y - 24 * s - i * 20 * s
    const w = 34 * s - i * 3.4 * s
    tiers.push(
      <Fill
        key={`t${String(i)}`}
        d={blob(x, yy, w, 4 * s, 0.5 * s, seed + i + 1, 10)}
        fill={c.brass}
      />
    )
    if (lit)
      for (let k = -2; k <= 2; k++) {
        const twinkles = (i + k) % 3 === 0
        tiers.push(
          <circle
            key={`l${String(i)}${String(k)}`}
            className={twinkles ? "place-twinkle" : undefined}
            data-mover="lamp"
            cx={f(x + k * w * 0.42)}
            cy={f(yy - 5 * s)}
            r={f(2.6 * s)}
            fill={c.lamp}
          />
        )
      }
  }
  return (
    <>
      {lit ? (
        <Fill
          d={blob(x, y - 90 * s, 60 * s, 90 * s, 4 * s, seed + 20)}
          fill={c.lamp}
          opacity={0.18}
        />
      ) : null}
      <Stroke d={path`M${x} ${y}V${y - 150 * s}`} stroke={c.brass} width={10 * s} />
      <Fill d={blob(x, y - 4 * s, 22 * s, 8 * s, s, seed)} fill={c.goldD} />
      {tiers}
    </>
  )
}
