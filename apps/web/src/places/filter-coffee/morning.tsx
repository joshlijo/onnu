import type { ReactNode } from "react"
import { Clip, Fill, path, Stroke } from "../draw/paint"
import { pts, rough, wob } from "../draw/paths"
import type { CoffeeScene } from "./coffee-band"
import { Bananas, Boiler, SteelCounter, TumblerStack } from "./counter"
import { MorningStreet } from "./morning-street"
import { PairSteam, STEEL, SteelPair } from "./steel"

// D123 filter coffee, 5 am to 10 am: a darshini counter at opening time (coffee-day.js kMorning).

const OPENING = rough(
  pts([130, 100, 800, 96, 1470, 100, 1476, 380, 1470, 636, 800, 640, 124, 636, 120, 380]),
  2,
  310
)
const TILE = 56
const TILE_LINES =
  Array.from({ length: 30 }, (_, i) => path`M${i * TILE} 0V900`).join("") +
  Array.from({ length: 17 }, (_, i) => path`M0 ${i * TILE}H1600`).join("")
const SHUTTER_LINES = Array.from({ length: 5 }, (_, i) => path`M114 ${90 + i * 8}H1486`).join("")

function art(sceneId: string): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill="#ece6d8" />
      <Stroke d={TILE_LINES} stroke="#d4ccbc" width={2} opacity={0.8} />
      <Clip id={sceneId} d={OPENING}>
        <MorningStreet />
      </Clip>
      <Stroke d={OPENING} stroke="#5a4636" width={18} />
      <Fill d={rough(pts([110, 84, 1490, 80, 1490, 124, 110, 128]), 1.5, 321)} fill="#8a868c" />
      <Stroke d={SHUTTER_LINES} stroke="#6e6a70" width={2} />
      <Fill
        d={wob(pts([380, 96, 1100, 96, 900, 640, 180, 640]), 6, 322)}
        fill="#ffd890"
        opacity={0.14}
      />
      <SteelCounter y={640} lit="#fff0c8" />
      <TumblerStack x={1150} y={640} seed={330} />
      <Boiler x={1370} y={640} seed={340} />
      <SteelPair c={STEEL.fog} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Bananas x={240} y={130} seed={350} />
      <PairSteam colour="#ffffff" />
      <g className="place-steam" data-mover="boiler-steam">
        <Stroke d="M1370 460C1356 430 1384 410 1370 380" stroke="#ffffff" width={8} opacity={0.7} />
      </g>
    </>
  )
}

export const MORNING: CoffeeScene = {
  edge: 3,
  grain: 0.24,
  art,
  movers,
  field: "#efe4d0",
  motif: "#dcc8a8",
}
