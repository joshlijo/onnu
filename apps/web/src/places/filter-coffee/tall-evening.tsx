import type { ReactNode } from "react"
import { at, Stroke, path } from "../draw/paint"
import type { CoffeeScene } from "./coffee-band"
import { Outside } from "./evening"
import { PairSteam, STEEL, SteelPair } from "./steel"
import { HERO, Sill, STRIP_BASE, TALL_EDGE, TALL_GRAIN, TALL_WIDTH } from "./tall-shared"
import { Curtain, Jasmine, OilLamp } from "./window-parts"

// D140, coffee-tall-options.js reLaid: the evening's rain city slid so its street ends at the
// sill, the window posts at both edges, the tumblers in the strip, the lamp beside them.

const WIDE_CURTAIN_WIDTH = 1596
const CURTAIN_SCALE = 0.4
const POST = "#6a4436"

function art(sceneId: string): ReactNode {
  const base = STRIP_BASE
  return (
    <>
      <g transform={at(-605, base - 690)}>
        <Outside sceneId={sceneId} trees={false} />
      </g>
      <Stroke d={path`M6 0V${base}`} stroke={POST} width={14} />
      <Stroke d={path`M384 0V${base}`} stroke={POST} width={14} />
      <Jasmine x={26} y={-10} flower="#fff0dc" leaf="#5d7a40" />
      <Sill base={base} wall="#8a6a62" face="#946a50" top="#c8a07a" />
      <SteelPair c={STEEL.rain} {...HERO} />
      <OilLamp x={262} y={base - 4} scale={0.85} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <g
        transform={at(
          TALL_WIDTH - WIDE_CURTAIN_WIDTH * CURTAIN_SCALE,
          STRIP_BASE - 640,
          CURTAIN_SCALE,
          1
        )}
      >
        <Curtain fill="#9a6a7a" pleat="#865a6a" back="#5a3a48" top="#7a4a5a" seed={20} />
      </g>
      <PairSteam colour="#fff0dc" {...HERO} />
    </>
  )
}

export const EVENING_TALL: CoffeeScene = { edge: TALL_EDGE, grain: TALL_GRAIN, art, movers }
