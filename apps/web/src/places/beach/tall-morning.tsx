import type { ReactNode } from "react"
import { Glow } from "../draw/glow"
import { Fill, Stroke } from "../draw/paint"
import { blob, marks } from "../draw/paths"
import { Cloud } from "../draw/scenery"
import { Jasmine } from "../filter-coffee/window-parts"
import type { SceneArt } from "../place-band"
import { COCONUT_DIM } from "./coconuts"
import { Boat, TallKite } from "./parts"
import {
  HeroCoconuts,
  HORIZON,
  Posts,
  STRIP_BASE,
  TALL_EDGE,
  TALL_GRAIN,
  TallCurtain,
  TallLedge,
  TallSea,
  TallWave,
} from "./tall-shared"

// D140 beach, 5 am to 10 am, drawn tall (beach-tall-four.js morningBeach).

const SEA_DEPTH = STRIP_BASE - HORIZON

function art(): ReactNode {
  return (
    <>
      <rect width="390" height="844" fill="#e6c48f" />
      <TallSea
        sky={[
          ["#eeb98f", 150],
          ["#f6d3a4", 205],
          ["#fbe4b8", HORIZON],
        ]}
        sea={[
          ["#7db4ae", HORIZON],
          ["#6aa5a3", 330],
          ["#5b979a", 420],
        ]}
        between={
          <>
            <Glow x={250} y={HORIZON} rx={120} ry={110} fill="#fbe0a0" opacity={0.5} />
            <Fill d={blob(250, HORIZON - 2, 56, 56, 1, 411, 20)} fill="#fff3c9" />
          </>
        }
        over={
          <>
            <Stroke
              d={marks(10, HORIZON + 10, 370, SEA_DEPTH - 20, 70, 9, 28, 0, 0.08)}
              stroke="#8fc4bd"
              width={3}
              opacity={0.7}
            />
            <Stroke
              d={marks(190, HORIZON + 6, 120, 150, 30, 8, 24, 0, 0.05)}
              stroke="#fff0c2"
              width={4}
              opacity={0.85}
            />
            <Boat x={300} y={HORIZON + 24} hull="#5b4636" sail="#f4e7c8" />
            <Boat x={60} y={HORIZON + 40} hull="#6b5442" sail="" />
          </>
        }
      />
      <Posts wood="#8b5a38" highlight="#a97444" />
      <Jasmine x={26} y={-10} flower="#fffdf2" leaf="#6c8a4a" />
      <TallLedge top="#d9ab78" face="#b98655" wall="#dcb783" lit="#f4cf98" litOpacity={0.7} />
      <Fill d={blob(174, STRIP_BASE - 2, 70, 6, 2, 91)} fill="#9a6a3f" opacity={0.4} />
      <HeroCoconuts dim={COCONUT_DIM.morning} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Cloud x={120} y={130} size={0.7} fill="#fff2dc" seed={3} duration={50} />
      <Cloud x={250} y={100} size={0.5} fill="#fff2dc" seed={6} duration={64} />
      <TallKite x={250} y={170} fill="#d9534f" string="#b3402f" />
      <TallWave colour="#fff8e8" />
      <TallCurtain fill="#d98c6a" pleat="#c47a5a" back="#9c553b" top="#b9694c" seed={18} />
    </>
  )
}

export const MORNING_TALL: SceneArt = { edge: TALL_EDGE, grain: TALL_GRAIN, art, movers }
