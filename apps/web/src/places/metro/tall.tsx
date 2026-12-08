import type { ReactNode } from "react"
import { Band, Fill, at } from "../draw/paint"
import { blob, pts } from "../draw/paths"
import { Cloud, Stars } from "../draw/scenery"
import type { PlaceScene } from "../place-band"
import { STRIP_BASE, TALL_EDGE, TALL_GRAIN } from "../filter-coffee/tall-shared"
import type { TimeBand } from "../time-band"
import { City, Train } from "./city"
import { Hedge, Lights, Road, Viaduct } from "./ground"
import { TALL_GROUND } from "./ground-shapes"
import { METRO_PALETTES, type MetroPalette } from "./palettes"

// D140 metro, drawn tall (metro-tall-four.js): the skyline taller behind the deck, the train in
// the free strip under the piles, the hedge and road below.

const TRAIN_SCALE = 0.8
const TRAIN_X = -40
const TRAIN_HEIGHT = 64
const CITY_SCALE = 1.3
const CITY_SHIFT = -520
const SUN_HALO_SCALE = 2.2
const TALL_SUN: Record<TimeBand, { x: number; y: number; r: number }> = {
  morning: { x: 290, y: 330, r: 50 },
  day: { x: 320, y: 90, r: 44 },
  evening: { x: 100, y: 440, r: 80 },
  night: { x: 0, y: 0, r: 0 },
}

function Sky({ p, band }: { p: MetroPalette; band: TimeBand }): ReactNode {
  const { x, y, r } = TALL_SUN[band]
  return (
    <>
      <rect width="390" height="844" fill={p.sky} />
      <Band
        points={pts([-20, 260, 410, 250, 410, STRIP_BASE, -20, STRIP_BASE])}
        fill={p.sky2}
        seed={2}
        jitter={8}
      />
      {band === "night" ? (
        <Stars count={50} x={0} y={0} w={390} h={330} seed={8} fill="#fff3d8" rMax={2} />
      ) : (
        <>
          <Fill
            d={blob(x, y, r * SUN_HALO_SCALE, r * SUN_HALO_SCALE, 3, 3, 18)}
            fill={p.sun.halo}
            opacity={0.5}
          />
          <Fill d={blob(x, y, r, r, 0.8, 4, 20)} fill={p.sun.fill} />
        </>
      )}
    </>
  )
}

export function tallScene(band: TimeBand): PlaceScene {
  const p = METRO_PALETTES[band]
  const night = band === "night"
  return {
    edge: TALL_EDGE,
    grain: TALL_GRAIN,
    art: () => (
      <>
        <Sky p={p} band={band} />
        <g transform={at(CITY_SHIFT, 0, CITY_SCALE)}>
          <City p={p} y0={(STRIP_BASE + 24) / CITY_SCALE} seed={11} />
        </g>
        <Viaduct p={p} g={TALL_GROUND} shade={band === "day"} />
        <Hedge p={p} g={TALL_GROUND} night={night} />
        <Road p={p} g={TALL_GROUND} night={night} />
        {p.lit ? <Lights g={TALL_GROUND} /> : null}
      </>
    ),
    movers: () => (
      <>
        <g className="metro-glide-tall" data-mover="train">
          <g transform={at(0, STRIP_BASE - 4 - TRAIN_HEIGHT * TRAIN_SCALE, TRAIN_SCALE)}>
            <Train p={p} x={TRAIN_X} y={0} />
          </g>
        </g>
        {night ? null : (
          <>
            <Cloud
              x={110}
              y={120}
              size={0.5}
              fill={p.cloud}
              seed={3}
              duration={60}
              opacity={0.85}
            />
            <Cloud x={300} y={200} size={0.4} fill={p.cloud} seed={6} duration={50} opacity={0.8} />
          </>
        )}
      </>
    ),
  }
}
