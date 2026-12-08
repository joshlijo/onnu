import type { ReactNode } from "react"
import { Band, Fill, Stroke, at } from "../draw/paint"
import { blob, pts } from "../draw/paths"
import { Cloud, Stars, Tree } from "../draw/scenery"
import { TALL_EDGE, TALL_GRAIN, TALL_HEIGHT, TALL_WIDTH } from "../filter-coffee/tall-shared"
import type { PlaceScene } from "../place-band"
import type { TimeBand } from "../time-band"
import { TEA_PALETTES, type TeaPalette } from "./palettes"
import { CloudShadows, Hut, Plucker } from "./parts"
import { Ridges, ridgeY } from "./tall-ridges"

// D140 Munnar tea hills, drawn tall (tea-hills-tall-four.js): five ridges rising behind the piles,
// and in the free strip under them (D139) the hut on its hill and, at midday, the pluckers on the
// front slope; at dawn a sea of mist with the hut hill and two more hilltops standing out of it.
const FRONT_RIDGE = 4
const BACK_RIDGE = 3
const SUNS: Record<TimeBand, { x: number; y: number; r: number }> = {
  morning: { x: 290, y: 236, r: 34 },
  day: { x: 300, y: 84, r: 30 },
  evening: { x: 292, y: 250, r: 54 },
  night: { x: 0, y: 0, r: 0 },
}
const SARIS = ["#c0392b", "#e8a33a", "#7a3b95", "#2e6fa3", "#d9534f", "#e85a9a"]
const HUT = { x: 36, y: 512, scale: 0.78 }
const DAWN_HUT_RISE = 20
const SHADOWS = [
  [80, 480, 120, 40, 0],
  [280, 600, 150, 52, 14],
  [180, 380, 100, 28, 28],
] as const
const FRONT_PLUCKERS = [
  [138, 1.05],
  [218, 1.1],
  [320, 1],
] as const
const BACK_PLUCKERS = [
  [110, 0.8],
  [270, 0.8],
  [350, 0.74],
] as const

function Sky({ p, band }: { p: TeaPalette; band: TimeBand }): ReactNode {
  const { x, y, r } = SUNS[band]
  return (
    <>
      <rect width={TALL_WIDTH} height={TALL_HEIGHT} fill={p.sky} />
      <Band
        points={pts([-20, 130, 410, 120, 410, 400, -20, 400])}
        fill={p.sky2}
        seed={2}
        jitter={8}
      />
      {band === "night" ? (
        <>
          <Stars count={70} x={0} y={0} w={390} h={280} seed={8} fill="#eaf2ff" rMax={2.2} />
          <Fill d={blob(300, 90, 18, 18, 0.7, 3, 16)} fill="#f3ecd0" />
          <Fill d={blob(307, 85, 16, 16, 0.7, 4, 16)} fill={p.sky} />
          <Fill d={blob(300, 90, 44, 44, 3, 5, 16)} fill="#f3ecd0" opacity={0.07} />
        </>
      ) : (
        <>
          <Fill d={blob(x, y, r * 2.4, r * 2.4, 3, 3, 18)} fill={p.sun.halo} opacity={0.45} />
          <Fill d={blob(x, y, r, r, 0.8, 4, 20)} fill={p.sun.fill} />
        </>
      )}
    </>
  )
}
function MiddayPluckers({ id }: { id: string }): ReactNode {
  const spots = [
    ...BACK_PLUCKERS.map(([x, scale]) => ({ x, scale, ridge: BACK_RIDGE, drop: 22 })),
    ...FRONT_PLUCKERS.map(([x, scale]) => ({ x, scale, ridge: FRONT_RIDGE, drop: 30 })),
  ]
  return (
    <>
      {spots.map(({ x, scale, ridge, drop }, k) => (
        <Plucker
          key={k}
          x={x}
          y={ridgeY(ridge, x) + drop}
          scale={scale}
          sari={SARIS[k % SARIS.length] ?? "#c0392b"}
          seed={600 + k}
        />
      ))}
      <CloudShadows
        id={`${id}cs`}
        top={270}
        width={390}
        height={574}
        className="tea-shade-tall"
        jitter={8}
        opacity={0.24}
        shadows={SHADOWS}
      />
    </>
  )
}

export function tallScene(band: TimeBand): PlaceScene {
  const p = TEA_PALETTES[band]
  const night = band === "night"
  const hutY = band === "morning" ? HUT.y - DAWN_HUT_RISE : HUT.y
  const treeY = band === "morning" ? 486 : 500
  return {
    edge: TALL_EDGE,
    grain: TALL_GRAIN,
    art: (id) => (
      <>
        <Sky p={p} band={band} />
        <Ridges p={p} band={band} />
        <g transform={at(HUT.x, hutY)}>
          <Hut x={0} y={0} scale={HUT.scale} p={p} />
        </g>
        <Tree x={176} y={treeY} r={22} trunk="#3a2a20" crown={p.tree} seed={5} />
        <Tree x={150} y={treeY + 8} r={16} trunk="#3a2a20" crown={p.tree} seed={8} />
        {band === "day" ? <MiddayPluckers id={id} /> : null}
      </>
    ),
    movers: () => (
      <>
        {night ? (
          <g className="tea-shoot" data-mover="shooting-star">
            <Stroke d="M310 110l30 -16" stroke="#fff" width={2} />
          </g>
        ) : (
          <>
            <Cloud x={90} y={110} size={0.5} fill={p.cloud} seed={3} duration={56} opacity={0.9} />
            {band === "day" ? (
              <>
                <Cloud
                  x={250}
                  y={150}
                  size={0.6}
                  fill={p.cloud}
                  seed={7}
                  duration={70}
                  opacity={0.95}
                />
                {[
                  [60, 200],
                  [96, 190],
                  [132, 202],
                ].map(([x, y], k) => (
                  <g
                    key={k}
                    className="place-drift"
                    data-mover="bird"
                    style={{ animationDuration: `${String(34 + k * 6)}s` }}
                  >
                    <Stroke
                      d={`M${String(x)} ${String(y)}q5 -5 10 0q5 -5 10 0`}
                      stroke="#6e8a80"
                      width={2}
                    />
                  </g>
                ))}
              </>
            ) : null}
          </>
        )}
        <g
          className="place-steam"
          data-mover="smoke"
          transform={at(HUT.x + 60 * HUT.scale, hutY - 100 * HUT.scale)}
        >
          <Stroke d="M0 0q-4 -10 2 -20t-2 -16" stroke="#fff" width={3} opacity={0.75} />
        </g>
      </>
    ),
  }
}
