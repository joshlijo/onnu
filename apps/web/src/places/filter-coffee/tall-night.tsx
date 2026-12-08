import type { ReactNode } from "react"
import { at, Fill } from "../draw/paint"
import { blob, pts, rough } from "../draw/paths"
import type { CoffeeScene } from "./coffee-band"
import { Bulb, NightCity, Plane, type Tower } from "./night"
import { PairSteam, STEEL, SteelPair } from "./steel"
import { HERO, Sill, STRIP_BASE, TALL_EDGE, TALL_GRAIN } from "./tall-shared"

// D140, coffee-tall-four.js nightTall: the city lights slid so the towers stand behind the
// tumblers, the moon in the frame, the bulb and the aircraft above them.

const MOON_AT = [300, 150] as const
const TOWERS: readonly Tower[] = [
  [250, 210],
  [330, 260],
  [170, 180],
  [80, 240],
  [20, 280],
]
const WORLD_AT = at(0, STRIP_BASE - 640)
const BULB_SHIFT = at(-80, 0)
const PLANE_Y = 200 + (STRIP_BASE - 640) * 0.2
const LIT_STRIP = pts([
  HERO.x - 10,
  STRIP_BASE - 6,
  HERO.x + 300,
  STRIP_BASE - 10,
  HERO.x + 320,
  STRIP_BASE + 4,
  HERO.x,
  STRIP_BASE + 8,
])

function art(): ReactNode {
  return (
    <>
      <rect width="390" height="844" fill="#121838" />
      <g transform={WORLD_AT}>
        <NightCity moon={MOON_AT} towers={TOWERS} />
      </g>
      <Sill base={STRIP_BASE} wall="#1a1834" face="#3e3448" top="#5a4a5a" />
      <Fill d={rough(LIT_STRIP, 2, 50)} fill="#f0b866" opacity={0.45} />
      <Fill d={blob(340, STRIP_BASE - 22, 40, 30, 4, 81)} fill="#1e3a30" />
      <SteelPair c={STEEL.night} {...HERO} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <g transform={BULB_SHIFT}>
        <Bulb />
      </g>
      <Plane y={PLANE_Y} />
      <PairSteam colour="#ffe9c4" {...HERO} />
    </>
  )
}

export const NIGHT_TALL: CoffeeScene = { edge: TALL_EDGE, grain: TALL_GRAIN, art, movers }
