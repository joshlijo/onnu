import type { ReactNode } from "react"
import { Band, Fill, Stroke } from "../draw/paint"
import { blob, marks, pts } from "../draw/paths"
import { Cloud, Stars, Tree } from "../draw/scenery"
import type { PlaceScene } from "../place-band"
import type { TimeBand } from "../time-band"
import { TEA_PALETTES, type TeaPalette } from "./palettes"
import { CloudShadows, Hut, Plucker } from "./parts"
import { Ridges, ridgeY } from "./wide-ridges"

// D123 Munnar tea hills, wide (p2.js thWide): a hut with a thread of smoke under five ridges of tea,
// mist rolling between them, and at midday pluckers in saris with cloud shadows sliding over the
// slopes.

const SARIS = ["#c0392b", "#e8a33a", "#7a3b95", "#2e6fa3", "#d9534f", "#e85a9a", "#f2c230"]
const PLUCKERS: readonly (readonly [number, number])[] = [
  [3, 560],
  [3, 700],
  [3, 1340],
  [3, 1470],
  [4, 620],
  [4, 760],
  [4, 1060],
  [4, 1220],
  [4, 1400],
]
const SHADOWS = [
  [300, 560, 260, 60, 0],
  [900, 680, 340, 80, 18],
  [1400, 500, 220, 46, 34],
] as const
const HALO_SCALE = 2.4
const FRONT_RIDGE = 4

function Sky({ p, night }: { p: TeaPalette; night: boolean }): ReactNode {
  const { x, y, r, halo, fill } = p.sun
  return (
    <>
      <rect width="1600" height="900" fill={p.sky} />
      <Band
        points={pts([0, 260, 1600, 250, 1600, 520, 0, 520])}
        fill={p.sky2}
        seed={2}
        jitter={8}
      />
      {night ? (
        <>
          <Stars count={190} x={0} y={0} w={1600} h={420} seed={8} fill="#eaf2ff" rMax={2.6} />
          <Stroke
            d={marks(300, 60, 1000, 300, 260, 9, 3, -0.45, 0.2)}
            stroke="#c9d8ff"
            width={2.5}
            opacity={0.35}
          />
          <g className="tea-shoot" data-mover="shooting-star">
            <Stroke d="M1260 120l50 -26" stroke="#fff" width={3} />
          </g>
        </>
      ) : (
        <>
          <Fill
            d={blob(x, y, r * HALO_SCALE, r * HALO_SCALE, 3, 3, 18)}
            fill={halo}
            opacity={0.45}
          />
          <Fill d={blob(x, y, r, r, 0.8, 4, 20)} fill={fill} />
        </>
      )}
    </>
  )
}

function MiddayPluckers({ id }: { id: string }): ReactNode {
  return (
    <>
      {PLUCKERS.map(([ridge, x], k) => (
        <Plucker
          key={k}
          x={x}
          y={ridgeY(ridge, x) + (ridge === FRONT_RIDGE ? 52 : 36)}
          scale={ridge === FRONT_RIDGE ? 1.25 : 0.9}
          sari={SARIS[k % SARIS.length] ?? "#c0392b"}
          seed={600 + k}
        />
      ))}
      <CloudShadows
        id={`${id}cs`}
        top={420}
        width={1600}
        height={480}
        className="tea-shade"
        jitter={10}
        opacity={0.22}
        shadows={SHADOWS}
      />
    </>
  )
}

export function wideScene(band: TimeBand): PlaceScene {
  const p = TEA_PALETTES[band]
  const night = band === "night"
  return {
    edge: 3,
    grain: 0.24,
    art: (id) => (
      <>
        <Sky p={p} night={night} />
        <Ridges p={p} night={night} />
        {band === "day" ? <MiddayPluckers id={id} /> : null}
        <Hut x={170} y={676} scale={1.4} p={p} />
        <Tree x={380} y={690} r={42} trunk="#3a2a20" crown={p.tree} seed={5} />
        <Tree x={120} y={700} r={30} trunk="#3a2a20" crown={p.tree} seed={8} />
      </>
    ),
    movers: () =>
      night ? null : (
        <>
          <Cloud x={560} y={150} size={1} fill={p.cloud} seed={3} duration={60} opacity={0.9} />
          {band === "day" ? (
            <>
              <Cloud
                x={1010}
                y={110}
                size={1.3}
                fill={p.cloud}
                seed={7}
                duration={70}
                opacity={0.95}
              />
              <Cloud
                x={220}
                y={90}
                size={0.9}
                fill={p.cloud}
                seed={9}
                duration={64}
                opacity={0.9}
              />
            </>
          ) : null}
          <g className="place-steam" data-mover="smoke">
            <Stroke d="M210 548q-8 -20 4 -40t-4 -36" stroke="#fff" width={5} opacity={0.7} />
          </g>
        </>
      ),
  }
}
