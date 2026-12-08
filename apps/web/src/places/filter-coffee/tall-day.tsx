import type { ReactNode } from "react"
import { at, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts, wob } from "../draw/paths"
import { Crown } from "./city"
import type { CoffeeScene } from "./coffee-band"
import { Bench, BARK, CANOPY, FallingLeaves, FarTrees } from "./day"
import { OldTrunk, SunSpots } from "./park"
import { PairSteam, STEEL, SteelPair } from "./steel"
import { STRIP_BASE, TALL_EDGE, TALL_GRAIN } from "./tall-shared"

// D140, D141, coffee-tall-four.js dayTall: the wide day scene's bench, old trunk and branch slid
// to fill the phone. The squirrel stays on the wide scene; here the leaves and the steam move.

const WORLD_AT = at(-90, STRIP_BASE - 640)
const PAIR = { x: 190, y: 642, scale: 0.88 } as const

function World(): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill="#e6f0d6" />
      <FarTrees />
      <Fill d={wob(pts([0, 400, 1600, 392, 1600, 640, 0, 640]), 5, 502)} fill="#c4dc84" />
      <Fill d={blob(900, 470, 520, 90, 10, 503)} fill="#e2ee9e" opacity={0.7} />
      <Fill d="M640 640C760 560 860 500 930 430L970 430C930 500 880 580 840 640Z" fill="#e0b080" />
      <Fill d={wob(pts([0, 620, 1600, 612, 1600, 900, 0, 900]), 4, 510)} fill="#4a6a44" />
      <SunSpots
        x0={0}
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
      <Stroke d="M140 270Q400 200 700 230" stroke={BARK} width={24} />
      <Stroke d="M700 230q60 -4 110 20" stroke={BARK} width={10} />
      <Crown x={300} y={90} rx={420} ry={170} colours={CANOPY} seed={540} count={60} />
      <SunSpots
        x0={0}
        y0={0}
        w={900}
        h={240}
        count={24}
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
      <SteelPair c={STEEL.shade} {...PAIR} />
    </>
  )
}

function art(): ReactNode {
  return (
    <>
      <rect width="390" height="844" fill="#24341f" />
      <g transform={WORLD_AT}>
        <World />
      </g>
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <g transform={WORLD_AT}>
        <FallingLeaves x0={120} width={260} y0={90} />
      </g>
      <g transform={WORLD_AT}>
        <PairSteam colour="#ffffff" {...PAIR} />
      </g>
    </>
  )
}

export const DAY_TALL: CoffeeScene = { edge: TALL_EDGE, grain: TALL_GRAIN, art, movers }
