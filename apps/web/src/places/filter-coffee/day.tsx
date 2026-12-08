import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, marks, pts, rng, rough, wob } from "../draw/paths"
import { Crown } from "./city"
import type { CoffeeScene } from "./coffee-band"
import { Gazebo, OldTrunk, Squirrel, SunSpots } from "./park"
import { PairSteam, STEEL, SteelPair } from "./steel"
import { Person } from "./street"

// D123 filter coffee, 10 am to 4 pm: a stone bench in deep shade under old rain trees, the park
// blazing in the sun beyond (coffee-day.js kMidday).

const FAR_GREENS = ["#9cbc8c", "#aac89a", "#8eb07e"] as const
const MID_GREENS = ["#5f9a5e", "#6faa66", "#4f8a54"] as const
export const CANOPY = ["#2f5a38", "#3f6e44", "#4f8250", "#2a4e32"] as const
const CANOPY_TOP = ["#2f5a38", "#3f6e44", "#4f8250"] as const
export const BARK = "#4a3a32"
const BENCH_LEG = "#6e6862"

export function FarTrees(): ReactNode {
  const next = rng(501)
  const trees: ReactNode[] = []
  for (let x = -60; x < 1700; x += 90 + next() * 60) {
    const y = 330 - next() * 50
    const rx = 110 + next() * 60
    const ry = 80 + next() * 30
    trees.push(
      <Crown
        key={x}
        x={x}
        y={y}
        rx={rx}
        ry={ry}
        colours={FAR_GREENS}
        seed={520 + Math.floor(x)}
        count={10}
      />
    )
  }
  return trees
}

/** The stone bench, its shadow and the sun-lit edge of its seat. */
export function Bench(): ReactNode {
  return (
    <>
      <Fill d={rough(pts([60, 780, 90, 780, 90, 660, 60, 660]), 1, 550)} fill={BENCH_LEG} />
      <Fill d={rough(pts([480, 780, 510, 780, 510, 660, 480, 660]), 1, 551)} fill={BENCH_LEG} />
      <Fill d={rough(pts([30, 652, 560, 648, 560, 700, 30, 704]), 1.5, 552)} fill="#8e8780" />
      <Fill d={rough(pts([24, 632, 566, 628, 566, 654, 24, 658]), 1.5, 553)} fill="#bdb6ae" />
      <Stroke d="M30 634L560 630" stroke="#e6e2dc" width={3} opacity={0.7} />
      <Fill d={blob(290, 800, 280, 16, 4, 554)} fill="#24341f" opacity={0.5} />
    </>
  )
}

function art(): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill="#e6f0d6" />
      <FarTrees />
      <Fill d={wob(pts([0, 400, 1600, 392, 1600, 640, 0, 640]), 5, 502)} fill="#c4dc84" />
      <Fill d={blob(900, 470, 520, 90, 10, 503)} fill="#e2ee9e" opacity={0.7} />
      <Fill d="M640 640C760 560 860 500 930 430L970 430C930 500 880 580 840 640Z" fill="#e0b080" />
      <Fill
        d="M700 640C800 570 880 510 940 440L956 440C910 510 860 580 800 640Z"
        fill="#f2cc98"
        opacity={0.7}
      />
      <Gazebo x={1200} y={440} />
      <Stroke d="M720 540V420" stroke="#2e2e30" width={5} />
      <Fill d={blob(720, 412, 10, 14, 1, 504)} fill="#2e2e30" />
      <Fill d={blob(720, 414, 5, 8, 0.5, 505)} fill="#f4f0d8" />
      <Person x={880} y={470} scale={0.55} shirt="#e8e0d0" legs="#4a5a6a" seed={506} cup={false} />
      <Person x={560} y={500} scale={0.6} shirt="#c0392b" legs="#3a3a48" seed={507} cup={false} />
      <Stroke d="M980 450V330M500 470V340" stroke="#5a4a3e" width={16} />
      <Crown x={980} y={300} rx={150} ry={80} colours={MID_GREENS} seed={508} count={22} />
      <Crown x={500} y={310} rx={140} ry={80} colours={MID_GREENS} seed={509} count={22} />
      <Fill d={blob(980, 452, 90, 8, 2, 513)} fill="#6a8a4a" opacity={0.5} />
      <Fill d={blob(500, 472, 80, 8, 2, 514)} fill="#6a8a4a" opacity={0.5} />
      <Fill d={wob(pts([0, 620, 1600, 612, 1600, 900, 0, 900]), 4, 510)} fill="#4a6a44" />
      <SunSpots
        x0={600}
        y0={620}
        w={1000}
        h={120}
        count={26}
        seed={511}
        colour="#d8e89a"
        opacity={0.55}
      />
      <Stroke
        d={marks(0, 640, 1600, 260, 60, 512, 24, 0, 0.6)}
        stroke="#6a5a3a"
        width={3}
        opacity={0.5}
      />
      <OldTrunk x={110} y={640} w={110} h={640} seed={520} lean={30} />
      <OldTrunk x={1440} y={640} w={140} h={640} seed={530} lean={-40} />
      <Stroke d="M140 270Q400 200 700 230" stroke={BARK} width={24} />
      <Stroke d="M1400 230Q1180 170 960 200" stroke={BARK} width={22} />
      <Stroke d="M700 230q60 -4 110 20M960 200q-70 -10 -120 10" stroke={BARK} width={10} />
      <Crown x={300} y={90} rx={420} ry={170} colours={CANOPY} seed={540} count={60} />
      <Crown x={1300} y={80} rx={460} ry={170} colours={CANOPY} seed={541} count={60} />
      <Crown x={800} y={30} rx={380} ry={110} colours={CANOPY_TOP} seed={542} count={40} />
      <SunSpots
        x0={0}
        y0={0}
        w={1600}
        h={240}
        count={40}
        seed={543}
        colour="#f4fac8"
        opacity={0.5}
      />
      <Bench />
      <SunSpots
        x0={40}
        y0={628}
        w={500}
        h={24}
        count={6}
        seed={555}
        colour="#f6fac8"
        opacity={0.55}
      />
      <SteelPair c={STEEL.shade} />
      <Fill d={blob(400, 644, 38, 7, 2, 556)} fill="#f6fac8" opacity={0.6} />
    </>
  )
}

/** Eight leaves drifting down from the canopy, started inside the given box. */
export function FallingLeaves({
  x0 = 200,
  width = 1200,
  y0 = 120,
}: {
  x0?: number
  width?: number
  y0?: number
}): ReactNode {
  const next = rng(560)
  return Array.from({ length: 8 }, (_, i) => {
    const x = x0 + next() * width
    const y = y0 + next() * 100
    const duration = (10 + next() * 6).toFixed(1)
    const delay = (next() * 14).toFixed(1)
    return (
      <g
        key={i}
        className="coffee-fall"
        data-mover="leaf"
        style={{ animationDuration: path`${duration}s`, animationDelay: path`-${delay}s` }}
      >
        <Fill
          d={wob(pts([x - 6, y, x, y - 4, x + 6, y, x, y + 4]), 1, 570 + i)}
          fill={i % 2 ? "#c8b050" : "#8aa050"}
        />
      </g>
    )
  })
}

function movers(): ReactNode {
  return (
    <>
      <g className="coffee-scurry" data-mover="squirrel">
        <g transform="translate(300,236) rotate(-10) scale(1.7)">
          <Squirrel />
        </g>
      </g>
      <FallingLeaves />
      <PairSteam colour="#ffffff" />
    </>
  )
}

export const DAY: CoffeeScene = {
  edge: 3,
  grain: 0.22,
  art,
  movers,
}
