import type { ReactNode } from "react"
import { Band, Fill } from "../draw/paint"
import { blob, pts } from "../draw/paths"
import { Cloud, Stars } from "../draw/scenery"
import type { PlaceScene } from "../place-band"
import type { TimeBand } from "../time-band"
import { City, Train } from "./city"
import { Hedge, Lights, Road, Viaduct } from "./ground"
import { WIDE_GROUND } from "./ground-shapes"
import { METRO_PALETTES, type MetroPalette } from "./palettes"

// D123 metro, wide (p5.js mtWide): the purple line on its viaduct in front of the skyline, trees
// and a road below. The train glides across now and then.

const SKYLINE_BASE = 610
const TRAIN_AT = { x: 1100, y: 492 } as const
const SUN_HALO_SCALE = 2.2

export function Sky({ p, night }: { p: MetroPalette; night: boolean }): ReactNode {
  const { x, y, r, halo, fill } = p.sun
  return (
    <>
      <rect width="1600" height="900" fill={p.sky} />
      <Band
        points={pts([0, 300, 1600, 290, 1600, 560, 0, 560])}
        fill={p.sky2}
        seed={2}
        jitter={8}
      />
      {night ? (
        <Stars count={80} x={0} y={0} w={1600} h={300} seed={8} fill="#fff3d8" rMax={2} />
      ) : (
        <>
          <Fill
            d={blob(x, y, r * SUN_HALO_SCALE, r * SUN_HALO_SCALE, 3, 3, 18)}
            fill={halo}
            opacity={0.5}
          />
          <Fill d={blob(x, y, r, r, 0.8, 4, 20)} fill={fill} />
        </>
      )}
    </>
  )
}

export function wideScene(band: TimeBand): PlaceScene {
  const p = METRO_PALETTES[band]
  const night = band === "night"
  return {
    edge: 3,
    grain: 0.26,
    art: () => (
      <>
        <Sky p={p} night={night} />
        <City p={p} y0={SKYLINE_BASE} seed={11} />
        <Viaduct p={p} g={WIDE_GROUND} shade={band === "day"} />
        <Hedge p={p} g={WIDE_GROUND} night={night} />
        <Road p={p} g={WIDE_GROUND} night={night} />
        {p.lit ? <Lights g={WIDE_GROUND} /> : null}
      </>
    ),
    movers: () => (
      <>
        <g className="metro-glide" data-mover="train">
          <Train p={p} {...TRAIN_AT} />
        </g>
        {night ? null : (
          <Cloud x={560} y={170} size={1.1} fill={p.cloud} seed={3} duration={60} opacity={0.85} />
        )}
      </>
    ),
  }
}
