import type { ReactNode } from "react"
import { Band, Fill, Stroke, at } from "../draw/paint"
import { blob, marks, pts, rough } from "../draw/paths"
import { Cloud, Stars } from "../draw/scenery"
import { STRIP_BASE, TALL_EDGE, TALL_GRAIN, TALL_HEIGHT } from "../filter-coffee/tall-shared"
import type { PlaceScene } from "../place-band"
import type { TimeBand } from "../time-band"
import { LampRow } from "./lamps"
import { TEMPLE_PALETTES, type TemplePalette } from "./palettes"
import { Stroll, type StrollSpec } from "./pilgrims"
import { Arcade, Gopuram, Tower, type ArcadeShape } from "./tower"

// D140 Big Temple, drawn tall (temple-tall-four.js): the tower rising behind the piles, the gopuram
// small on the left, and the wall, arcade and walking pilgrims in the free strip under the piles
// (D139). No pigeons and no flag (A32).

const TOWER_X = 262
const WALL_HEIGHT = 56
const WALL_TOP = STRIP_BASE - 52
const GOPURAM_SCALE = 0.4
const GOPURAM_X = 60
const SUN_HALO_SCALE = 2.3
const WALK_FROM = -60
const WALK_TO = 450
const ARCADE: ArcadeShape = {
  from: 6,
  step: 38,
  until: 400,
  foot: STRIP_BASE + 6,
  spring: STRIP_BASE - 18,
  crown: STRIP_BASE - 28,
  width: 15,
  mid: 7,
}
const SUNS: Record<TimeBand, { x: number; y: number; r: number }> = {
  morning: { x: 74, y: 330, r: 40 },
  day: { x: 70, y: 96, r: 36 },
  evening: { x: 84, y: 372, r: 58 },
  night: { x: 0, y: 0, r: 0 },
}
const PILGRIMS: readonly StrollSpec[] = [
  {
    x: 60,
    y: STRIP_BASE + 36,
    scale: 0.62,
    dir: 1,
    duration: 60,
    cloth: "#f4efe6",
    top: "#f4efe6",
    basket: false,
    seed: 1,
  },
  {
    x: 150,
    y: STRIP_BASE + 44,
    scale: 0.64,
    dir: 1,
    duration: 66,
    cloth: "#c0392b",
    top: "#e8a33a",
    basket: true,
    seed: 2,
  },
  {
    x: 300,
    y: STRIP_BASE + 52,
    scale: 0.7,
    dir: -1,
    duration: 70,
    cloth: "#2e6fa3",
    top: "#f4efe6",
    basket: false,
    seed: 3,
  },
  {
    x: 380,
    y: STRIP_BASE + 40,
    scale: 0.62,
    dir: -1,
    duration: 58,
    cloth: "#7a3b95",
    top: "#e85a9a",
    basket: true,
    seed: 4,
  },
]

function Sky({ p, band }: { p: TemplePalette; band: TimeBand }): ReactNode {
  const { x, y, r } = SUNS[band]
  return (
    <>
      <rect width="390" height={TALL_HEIGHT} fill={p.sky} />
      <Band
        points={pts([-20, 150, 410, 140, 410, STRIP_BASE, -20, STRIP_BASE])}
        fill={p.sky2}
        seed={2}
        jitter={8}
      />
      {band === "night" ? (
        <>
          <Stars count={60} x={0} y={0} w={390} h={300} seed={8} fill="#fff3d8" rMax={2} />
          <Fill d={blob(60, 120, 22, 22, 0.8, 3, 18)} fill="#f3e6c4" />
          <Fill d={blob(68, 114, 20, 20, 0.8, 4, 18)} fill={p.sky} />
          <Fill d={blob(60, 120, 50, 50, 3, 5, 18)} fill="#f3e6c4" opacity={0.07} />
        </>
      ) : (
        <>
          <Fill
            d={blob(x, y, r * SUN_HALO_SCALE, r * SUN_HALO_SCALE, 3, 3, 18)}
            fill={p.sun.halo}
            opacity={0.5}
          />
          <Fill d={blob(x, y, r, r, 0.8, 4, 20)} fill={p.sun.fill} />
        </>
      )}
    </>
  )
}

function Courtyard({ p }: { p: TemplePalette }): ReactNode {
  const top = STRIP_BASE + WALL_HEIGHT
  return (
    <>
      <rect y={top} width="390" height={TALL_HEIGHT - top} fill={p.ground} />
      <Stroke
        d={marks(0, STRIP_BASE + 70, 390, 250, 24, 4, 70, 0, 0.02)}
        stroke={p.groundMarks}
        width={3}
        opacity={0.6}
      />
      {Array.from({ length: 6 }, (_, k) => (
        <Stroke
          key={k}
          d={`M0 ${String(STRIP_BASE + 90 + k * 46)}H390`}
          stroke={p.groundMarks}
          width={2}
          opacity={0.35}
        />
      ))}
      {p.shadow ? (
        <Fill d={blob(TOWER_X, STRIP_BASE + 6, 150, 8, 2, 40)} fill="#6a4a2a" opacity={0.4} />
      ) : null}
    </>
  )
}

export function tallScene(band: TimeBand): PlaceScene {
  const p = TEMPLE_PALETTES[band]
  const night = band === "night"
  return {
    edge: TALL_EDGE,
    grain: TALL_GRAIN,
    art: () => (
      <>
        <Sky p={p} band={band} />
        {night ? (
          <Fill
            d={`M${String(TOWER_X - 40)} ${String(STRIP_BASE - 40)}L${String(TOWER_X - 150)} ${String(STRIP_BASE + 60)}h60zM${String(TOWER_X + 40)} ${String(STRIP_BASE - 40)}L${String(TOWER_X + 150)} ${String(STRIP_BASE + 60)}h-60z`}
            fill="#ffe3a0"
            opacity={0.08}
          />
        ) : null}
        <Tower
          cx={TOWER_X}
          baseY={STRIP_BASE - 52}
          w0={170}
          w1={56}
          h={330}
          p={p}
          night={night}
          seed={10}
        />
        <g
          transform={at(
            GOPURAM_X - 330 * GOPURAM_SCALE,
            STRIP_BASE - 52 - 700 * GOPURAM_SCALE,
            GOPURAM_SCALE
          )}
        >
          <Gopuram p={p} />
        </g>
        <Fill
          d={rough(
            pts([
              -10,
              WALL_TOP,
              400,
              WALL_TOP - 4,
              400,
              STRIP_BASE + WALL_HEIGHT,
              -10,
              STRIP_BASE + WALL_HEIGHT,
            ]),
            2,
            40
          )}
          fill={p.wall}
        />
        <Arcade p={p} shape={ARCADE} />
        <Courtyard p={p} />
        {p.lamps ? (
          <LampRow count={16} from={12} step={24} y={STRIP_BASE + 66} radius={3.4} />
        ) : null}
      </>
    ),
    movers: () => (
      <>
        {PILGRIMS.map((spec) => (
          <Stroll key={spec.seed} spec={spec} lo={WALK_FROM} hi={WALK_TO} />
        ))}
        {night ? (
          <g className="temple-shoot" data-mover="shooting-star">
            <Stroke d="M320 70l30 -16" stroke="#fff" width={2} />
          </g>
        ) : (
          <>
            <Cloud x={90} y={200} size={0.5} fill={p.cloud} seed={3} duration={60} opacity={0.85} />
            <Cloud x={110} y={270} size={0.4} fill={p.cloud} seed={6} duration={50} opacity={0.8} />
          </>
        )}
      </>
    ),
  }
}
