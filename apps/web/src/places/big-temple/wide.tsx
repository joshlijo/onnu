import type { ReactNode } from "react"
import { Band, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts, rough } from "../draw/paths"
import { Cloud, Stars } from "../draw/scenery"
import type { SceneArt } from "../place-band"
import type { TimeBand } from "../time-band"
import { LampRow } from "./lamps"
import { TEMPLE_PALETTES, type TemplePalette } from "./palettes"
import { StandingPilgrims, Stroll, type StrollSpec } from "./pilgrims"
import { Gopuram } from "./gopuram"
import { Arcade, Tower, type ArcadeShape } from "./tower"

// D123 Big Temple, wide (p3.js tmWide): the thirteen-tier tower on the right, the gopuram on the
// left, a long wall and arcade, and pilgrims walking the courtyard.

const WIDE_ARCADE: ArcadeShape = {
  from: 20,
  step: 64,
  until: 1600,
  foot: 772,
  spring: 738,
  crown: 722,
  width: 22,
  mid: 10,
}
const SUN_HALO_SCALE = 2.3
const WALK_FROM = -100
const WALK_TO = 1700
const PILGRIMS: readonly StrollSpec[] = [
  {
    x: 380,
    y: 850,
    scale: 1.25,
    dir: 1,
    duration: 70,
    cloth: "#f4efe6",
    top: "#f4efe6",
    basket: false,
    seed: 1,
  },
  {
    x: 430,
    y: 856,
    scale: 1.2,
    dir: 1,
    duration: 74,
    cloth: "#c0392b",
    top: "#e8a33a",
    basket: true,
    seed: 2,
  },
  {
    x: 1180,
    y: 872,
    scale: 1.35,
    dir: -1,
    duration: 82,
    cloth: "#2e6fa3",
    top: "#f4efe6",
    basket: false,
    seed: 3,
  },
  {
    x: 1460,
    y: 862,
    scale: 1.25,
    dir: -1,
    duration: 66,
    cloth: "#7a3b95",
    top: "#e85a9a",
    basket: true,
    seed: 4,
  },
]
const DAY_EXTRA: StrollSpec = {
  x: 760,
  y: 846,
  scale: 1.15,
  dir: 1,
  duration: 90,
  cloth: "#f4efe6",
  top: "#d9534f",
  basket: false,
  seed: 5,
}

function Sky({ p, night }: { p: TemplePalette; night: boolean }): ReactNode {
  const { x, y, r, halo, fill } = p.sun
  return (
    <>
      <rect width="1600" height="900" fill={p.sky} />
      <Band
        points={pts([0, 300, 1600, 290, 1600, 640, 0, 640])}
        fill={p.sky2}
        seed={2}
        jitter={8}
      />
      {night ? (
        <>
          <Stars count={110} x={0} y={0} w={1600} h={420} seed={8} fill="#fff3d8" rMax={2.4} />
          <Fill d={blob(420, 190, 40, 40, 0.8, 3, 18)} fill="#f3e6c4" />
          <Fill d={blob(436, 180, 36, 36, 0.8, 4, 18)} fill={p.sky} />
          <Fill d={blob(420, 190, 90, 90, 3, 5, 18)} fill="#f3e6c4" opacity={0.07} />
        </>
      ) : (
        <>
          <Fill
            d={blob(x, y, r * SUN_HALO_SCALE, r * SUN_HALO_SCALE, 3, 3, 18)}
            fill={halo}
            opacity={0.5}
          />
          <Fill d={blob(x, y, r, r, 0.8, 4, 20)} fill={fill} />
        </>
      )}
    </>
  )
}

export function wideScene(band: TimeBand): SceneArt {
  const p = TEMPLE_PALETTES[band]
  const night = band === "night"
  return {
    edge: 3,
    grain: 0.26,
    art: () => (
      <>
        <Sky p={p} night={night} />
        <rect y="700" width="1600" height="200" fill={p.ground} />
        <Stroke
          d={marks(0, 760, 1600, 140, 40, 4, 160, 0, 0.02)}
          stroke={p.groundMarks}
          width={3}
          opacity={0.6}
        />
        {night ? (
          <Fill d="M1180 760L1030 900h160zM1380 760L1580 900h-200z" fill="#ffe3a0" opacity={0.1} />
        ) : null}
        <Tower cx={1290} baseY={700} w0={420} w1={120} h={430} p={p} night={night} seed={10} />
        <Fill d={rough(pts([0, 700, 1600, 696, 1600, 770, 0, 774]), 2, 40)} fill={p.wall} />
        <Arcade p={p} shape={WIDE_ARCADE} />
        {p.shadow ? (
          <>
            <Fill d={blob(1290, 708, 300, 9, 2, 40)} fill="#6a4a2a" opacity={0.4} />
            <Fill d={blob(330, 706, 150, 7, 2, 41)} fill="#6a4a2a" opacity={0.4} />
          </>
        ) : null}
        <Gopuram p={p} />
        {night ? null : <StandingPilgrims />}
        {p.lamps ? (
          <>
            <LampRow count={44} from={700} step={21} y={694} radius={3.2} />
            <LampRow count={6} from={1090} step={40} y={760} radius={4} />
          </>
        ) : null}
      </>
    ),
    movers: () => (
      <>
        {night ? null : (
          <Cloud x={600} y={170} size={1} fill={p.cloud} seed={3} duration={60} opacity={0.85} />
        )}
        {[...PILGRIMS, ...(night ? [] : [DAY_EXTRA])].map((spec) => (
          <Stroll key={spec.seed} spec={spec} lo={WALK_FROM} hi={WALK_TO} />
        ))}
      </>
    ),
  }
}
