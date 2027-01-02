import type { ReactNode } from "react"
import { Glow } from "../draw/glow"
import { Fill, Stroke } from "../draw/paint"
import { blob, marks } from "../draw/paths"
import { Cloud } from "../draw/scenery"
import { Jasmine } from "../filter-coffee/window-parts"
import type { SceneArt } from "../place-band"
import { COCONUT_DIM } from "./coconuts"
import { Boat, Fan, TallKite } from "./parts"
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

// D140 beach, 10 am to 4 pm, drawn tall: the ceiling fan turns (beach-tall-four.js dayBeach).

const SEA_DEPTH = STRIP_BASE - HORIZON
const FAN = { x: 250, y: 72, size: 0.5 } as const

function art(): ReactNode {
  return (
    <>
      <rect width="390" height="844" fill="#eed8a8" />
      <TallSea
        sky={[
          ["#bfe0e4", 150],
          ["#d8eeee", 215],
          ["#f3f9f1", HORIZON],
        ]}
        sea={[
          ["#58bdb6", HORIZON],
          ["#43a8a8", 320],
          ["#3a98a0", 410],
        ]}
        between={<Glow x={300} y={70} rx={90} ry={50} fill="#fff" opacity={0.6} />}
        over={
          <>
            <Stroke
              d={marks(10, HORIZON + 10, 370, SEA_DEPTH - 20, 90, 9, 24, 0, 0.08)}
              stroke="#fff"
              width={3}
              opacity={0.85}
            />
            <Boat x={250} y={HORIZON + 22} hull="#5b4636" sail="#fff6e6" />
            <Boat x={50} y={HORIZON + 36} hull="#6b5442" sail="" />
          </>
        }
      />
      <Posts wood="#8b5a38" highlight="#a97444" />
      <Jasmine x={26} y={-10} flower="#fffdf2" leaf="#6c8a4a" />
      <TallLedge top="#e9c48c" face="#c08a58" wall="#e6cc98" lit="#fff6d8" litOpacity={0.9} />
      <Fill d={blob(176, STRIP_BASE - 2, 84, 7, 2, 91)} fill="#7a4a2a" opacity={0.5} />
      <HeroCoconuts dim={COCONUT_DIM.day} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Fan {...FAN} />
      <Cloud x={110} y={140} size={0.6} fill="#fff" seed={3} duration={70} opacity={0.9} />
      <TallKite x={60} y={190} fill="#d9534f" string="#b3402f" />
      <TallWave colour="#fff" />
      <TallCurtain fill="#e29a78" pleat="#c97d5c" back="#d08868" top="#e29a78" seed={18} />
    </>
  )
}

export const DAY_TALL: SceneArt = { edge: TALL_EDGE, grain: TALL_GRAIN, art, movers }
