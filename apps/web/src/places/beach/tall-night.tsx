import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, marks, pts, rough } from "../draw/paths"
import { Stars } from "../draw/scenery"
import { Jasmine } from "../filter-coffee/window-parts"
import type { PlaceScene } from "../place-band"
import { COCONUT_DIM } from "./coconuts"
import {
  HeroCoconuts,
  HORIZON,
  Posts,
  TALL_EDGE,
  TALL_GRAIN,
  TallCurtain,
  TallLedge,
  TallSea,
  TallWave,
} from "./tall-shared"

// D140 beach, 9 pm to 5 am, drawn tall. A36 D147: no hanging bulb; the moon sits beside the
// opponent panel, where the bulb's glow was (beach-night-moon.js, option A).

const MOON = "#f6efd0"
const SHORE_LIGHT = "#ffcf6b"
const SHORE_LIGHTS = 22
const MOON_X = 305
const MOON_Y = 118
const MOON_R = 20
const HALO_SCALE = 2.1
const TRACK_OFFSET = 28

function ShoreLights(): ReactNode {
  return Array.from({ length: SHORE_LIGHTS }, (_, i) => (
    <circle
      key={i}
      className={i % 4 ? undefined : "place-twinkle"}
      cx={14 + i * 17 + ((i * 37) % 7)}
      cy={HORIZON + 2 + ((i * 13) % 4)}
      r={1.2 + (i % 3) * 0.6}
      fill={SHORE_LIGHT}
      opacity={0.5 + (i % 4) * 0.12}
    />
  ))
}

function art(): ReactNode {
  return (
    <>
      <rect width="390" height="844" fill="#2e2a4f" />
      <TallSea
        sky={[
          ["#141c3d", 140],
          ["#1d2a55", 205],
          ["#2a3b6e", HORIZON],
        ]}
        sea={[
          ["#14284a", HORIZON],
          ["#0f2040", 330],
        ]}
        between={
          <>
            <g data-part="moon" data-cx={MOON_X} data-cy={MOON_Y}>
              <Fill
                d={blob(MOON_X, MOON_Y, MOON_R * HALO_SCALE, MOON_R * HALO_SCALE, 3, 61, 20)}
                fill={MOON}
                opacity={0.13}
              />
              <Fill d={blob(MOON_X, MOON_Y, MOON_R, MOON_R, 0.8, 62, 20)} fill={MOON} />
              <Fill
                d={blob(MOON_X + 10, MOON_Y - 6, MOON_R * 0.22, MOON_R * 0.19, 1, 63)}
                fill="#e6dcb4"
              />
            </g>
            <Stars count={40} x={10} y={10} w={370} h={220} seed={66} fill="#fff7d6" rMax={2.4} />
          </>
        }
        over={
          <>
            <Stroke
              d={marks(MOON_X - TRACK_OFFSET, HORIZON + 6, 56, 160, 22, 65, 24, 0, 0.04)}
              stroke={MOON}
              width={3}
              opacity={0.7}
            />
            <ShoreLights />
            <Fill
              d={rough(
                pts([60, HORIZON + 30, 130, HORIZON + 26, 124, HORIZON + 38, 66, HORIZON + 40]),
                1,
                21
              )}
              fill="#0a1530"
            />
            <circle cx="96" cy={HORIZON + 22} r="3.5" fill={SHORE_LIGHT} />
          </>
        }
      />
      <Posts wood="#4d3328" highlight="#8a5a3b" />
      <Jasmine x={26} y={-10} flower="#fff6dc" leaf="#4d6a3a" />
      <TallLedge top="#6b4a3a" face="#4d352c" wall="#241f42" lit="#f0b866" litOpacity={0.5} />
      <HeroCoconuts dim={COCONUT_DIM.night} />
    </>
  )
}

function movers(): ReactNode {
  return (
    <>
      <TallWave colour="#ffe9c4" />
      <TallCurtain fill="#6f4a6a" pleat="#573a55" back="#4a2f48" top="#7d5a78" seed={18} />
    </>
  )
}

export const NIGHT_TALL: PlaceScene = { edge: TALL_EDGE, grain: TALL_GRAIN, art, movers }
