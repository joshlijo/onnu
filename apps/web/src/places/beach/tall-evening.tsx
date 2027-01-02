import type { ReactNode } from "react"
import { Glow } from "../draw/glow"
import { Fill, Stroke } from "../draw/paint"
import { blob, marks } from "../draw/paths"
import { MoverSheet, Still } from "../draw/scene-stack"
import { Cloud, Stars } from "../draw/scenery"
import { Jasmine, OilLampBody, OilLampFlame } from "../filter-coffee/window-parts"
import type { StackArt } from "../place-band"
import { COCONUT_DIM } from "./coconuts"
import { Birds, Boat, EVENING_SUN } from "./parts"
import {
  HeroCoconuts,
  HORIZON,
  Posts,
  STRIP_BASE,
  TALL_EDGE,
  TALL_GRAIN,
  TallCurtain,
  TallLedge,
  TallSky,
  TallWater,
  TallWave,
} from "./tall-shared"

// D140 beach, 4 pm to 9 pm, drawn tall: the oil lamp beside the coconuts (beach-tall-four.js).

const SEA_DEPTH = STRIP_BASE - HORIZON
const GULLS = [
  [60, 190],
  [96, 210],
  [130, 182],
] as const
const LAMP_LIGHT = "#ffcf6b"

const LAMP = { x: 302, y: STRIP_BASE - 4, scale: 0.8 }

function Sky(): ReactNode {
  return (
    <>
      <rect width="390" height="844" fill="#d9a070" />
      <TallSky
        bands={[
          ["#6d5a98", 120],
          ["#a96a8e", 185],
          ["#e08a6a", 225],
          ["#f6b872", HORIZON],
        ]}
      />
      <Glow x={250} y={HORIZON} rx={130} ry={80} fill="#fbd48a" opacity={0.5} />
      <Fill d={blob(250, HORIZON - 2, 46, 46, 1, 6, 20)} fill={EVENING_SUN} />
      <Fill d={blob(90, 100, 18, 18, 0.8, 70, 18)} fill="#f6e7c8" />
      <Fill d={blob(100, 95, 17, 17, 0.8, 71, 18)} fill="#6d5a98" />
    </>
  )
}

function SeaAndLedge(): ReactNode {
  return (
    <>
      <TallWater
        bands={[
          ["#c98a8a", HORIZON],
          ["#b0748e", 330],
          ["#8a6a96", 415],
        ]}
      />
      <Stroke
        d={marks(10, HORIZON + 10, 370, SEA_DEPTH - 20, 50, 9, 24, 0, 0.08)}
        stroke="#d8a0a0"
        width={3}
        opacity={0.6}
      />
      <Stroke
        d={marks(160, HORIZON + 6, 160, 140, 36, 8, 26, 0, 0.05)}
        stroke="#ffe3a0"
        width={4}
        opacity={0.85}
      />
      <Boat x={280} y={HORIZON + 24} hull="#3b2a45" sail="#4a3550" />
      <Boat x={40} y={HORIZON + 38} hull="#3b2a45" sail="" />
      <circle cx="326" cy={HORIZON + 18} r="3.5" fill={LAMP_LIGHT} />
      <Posts wood="#7a4a36" highlight="#9c6246" />
      <Jasmine x={26} y={-10} flower="#fff0dc" leaf="#5d7a40" />
      <TallLedge top="#e0a868" face="#a8714a" wall="#c88c5e" lit="#f6c27a" litOpacity={0.75} />
      <HeroCoconuts dim={COCONUT_DIM.evening} />
      <OilLampBody {...LAMP} />
    </>
  )
}

// D281: back to front, with the stars and everything else that moves on sheets of their own.
function sheets(): ReactNode {
  return (
    <>
      <Still>
        <Sky />
      </Still>
      <MoverSheet>
        <Stars count={6} x={20} y={20} w={340} h={70} seed={9} fill="#fff0d0" rMax={1.6} />
      </MoverSheet>
      <Still>
        <SeaAndLedge />
      </Still>
      <MoverSheet>
        <OilLampFlame {...LAMP} />
        <Cloud x={120} y={150} size={0.6} fill="#f2b8a8" seed={3} duration={56} opacity={0.85} />
        <Cloud x={240} y={215} size={0.5} fill="#f6c4a0" seed={6} duration={70} opacity={0.8} />
        <Birds spots={GULLS} colour="#4a2f45" wing={12} width={2.6} />
        <TallWave colour="#fff0dc" />
        <TallCurtain fill="#c4735a" pleat="#ad5f4a" back="#7d3f35" top="#9a5240" seed={20} />
      </MoverSheet>
    </>
  )
}

export const EVENING_TALL: StackArt = { edge: TALL_EDGE, grain: TALL_GRAIN, sheets }
