import type { ReactNode } from "react"
import { at, Clip, path, Stroke } from "../draw/paint"
import { pts, rough } from "../draw/paths"
import type { CoffeeScene } from "./coffee-band"
import { Bananas, Boiler, SteelCounter, TumblerStack } from "./counter"
import { MorningStreet } from "./morning-street"
import { PairSteam, STEEL, SteelPair } from "./steel"
import { HERO, STRIP_BASE, TALL_EDGE, TALL_GRAIN } from "./tall-shared"

// D140, coffee-tall-four.js morningTall: the darshini's open front redrawn for the phone, the
// street slid so the bus and the shops fill the opening, the counter in the strip.

const TILE = 56
const WALL_LINES =
  Array.from({ length: 8 }, (_, i) => path`M${i * TILE} 0V844`).join("") +
  Array.from({ length: 16 }, (_, i) => path`M0 ${i * TILE}H390`).join("")
const STREET_SHIFT = at(-470, STRIP_BASE - 640)
const BOILER_AT = at(318, STRIP_BASE - 2, 0.8)
const OPENING = rough(
  pts([
    14,
    40,
    195,
    36,
    376,
    40,
    378,
    STRIP_BASE / 2,
    376,
    STRIP_BASE - 2,
    195,
    STRIP_BASE,
    14,
    STRIP_BASE - 2,
    12,
    STRIP_BASE / 2,
  ]),
  2,
  310
)

function art(sceneId: string): ReactNode {
  return (
    <>
      <rect width="390" height="844" fill="#ece6d8" />
      <Stroke d={WALL_LINES} stroke="#d4ccbc" width={2} opacity={0.8} />
      <Clip id={sceneId} d={OPENING}>
        <g transform={STREET_SHIFT}>
          <MorningStreet tall />
        </g>
      </Clip>
      <Stroke d={OPENING} stroke="#5a4636" width={14} />
      <SteelCounter y={STRIP_BASE - 2} lit="#fff0c8" />
      <g transform={BOILER_AT}>
        <Boiler x={0} y={0} seed={340} />
      </g>
      <g transform={at(292, STRIP_BASE - 2, 0.55)}>
        <TumblerStack x={0} y={0} seed={330} />
      </g>
      <SteelPair c={STEEL.fog} {...HERO} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Bananas x={250} y={96} seed={350} />
      <PairSteam colour="#ffffff" {...HERO} />
      <g transform={`${BOILER_AT} translate(-1370,-640)`}>
        <g className="place-steam" data-mover="boiler-steam">
          <Stroke
            d="M1370 460C1356 430 1384 410 1370 380"
            stroke="#ffffff"
            width={8}
            opacity={0.7}
          />
        </g>
      </g>
    </>
  )
}

export const MORNING_TALL: CoffeeScene = { edge: TALL_EDGE, grain: TALL_GRAIN, art, movers }
