import { Fill, Stroke, at, seconds } from "../draw/paint"
import { blob, marks } from "../draw/paths"
import { Cloud, Palm } from "../draw/scenery"
import { STRIP_BASE, TALL_EDGE, TALL_GRAIN } from "../filter-coffee/tall-shared"
import type { PlaceScene } from "../place-band"
import type { TimeBand } from "../time-band"
import { Torch } from "./buildings"
import { Elephant } from "./elephant"
import { Gate, LampTower } from "./gate-tower"
import { PROC_PALETTES, UMBRELLAS } from "./palettes"
import { Drummer } from "./people"
import { FarPalms, Ground, HORIZON, Sky } from "./tall-backdrop"

// D140 temple procession, drawn tall (procession-tall-four.js): the three elephants walk in a row in
// the free strip under the piles (D139), small enough that their umbrellas stay clear of the piles,
// with the drummers in front and the gate and the lamp tower on the horizon behind them.

const FEET = STRIP_BASE - 14
const ELEPHANTS = [
  { x: 118, drop: 0, s: 0.3, silk: 1, seed: 60 },
  { x: 205, drop: 4, s: 0.31, silk: 0, seed: 70 },
  { x: 292, drop: 8, s: 0.32, silk: 2, seed: 80 },
] as const
const DRUMMERS = 7
const GATE = { x: 58, scale: 0.3 }
const BIRDS = [
  [40, 230],
  [72, 244],
  [102, 226],
] as const

export function tallScene(band: TimeBand): PlaceScene {
  const c = PROC_PALETTES[band]
  const night = band === "night"
  const birdInk = band === "day" ? "#3a3a40" : "#4a3048"
  return {
    edge: TALL_EDGE,
    grain: TALL_GRAIN,
    art: () => (
      <>
        <Sky c={c} band={band} />
        <FarPalms c={c} />
        <Ground c={c} />
        <g transform={at(GATE.x, HORIZON + 12, GATE.scale)}>
          <Gate x={0} y={0} s={1} seed={30} lit={night} c={c} />
        </g>
        <LampTower x={350} y={HORIZON + 14} s={0.5} lit={c.lit} seed={40} c={c} />
        <Palm
          x={10}
          y={FEET - 4}
          h={150}
          lean={24}
          trunk={c.trunk}
          leaf={c.leaf}
          seed={3}
          scale={0.45}
        />
        <Palm
          x={384}
          y={FEET - 4}
          h={130}
          lean={-28}
          trunk={c.trunk}
          leaf={c.leaf}
          seed={4}
          scale={0.42}
        />
        {band === "day"
          ? ELEPHANTS.map((e) => (
              <Fill
                key={e.seed}
                d={blob(e.x, FEET + e.drop + 3, 42, 5, 2, 41)}
                fill="#7a4a30"
                opacity={0.35}
              />
            ))
          : null}
        {band === "morning" ? (
          <Stroke
            d={marks(0, 380, 390, 200, 5, 43, 300, 0.35, 0.02)}
            stroke="#fff4d8"
            width={30}
            opacity={0.07}
          />
        ) : null}
        {ELEPHANTS.map((e) => (
          <Elephant
            key={e.seed}
            x={e.x}
            y={FEET + e.drop}
            s={e.s}
            col={UMBRELLAS[e.silk]}
            seed={e.seed}
            c={c}
          />
        ))}
        {Array.from({ length: DRUMMERS }, (_, i) => (
          <Drummer
            key={i}
            x={48 + i * 49}
            y={FEET + 34 + (i % 2) * 4}
            s={0.5}
            seed={90 + i}
            up={i % 2 === 1}
            c={c}
          />
        ))}
        {night ? (
          <>
            <Torch x={18} y={FEET + 44} h={70} />
            <Torch x={372} y={FEET + 44} h={70} />
            <Torch x={196} y={FEET + 46} h={54} />
          </>
        ) : null}
      </>
    ),
    movers: () =>
      night ? (
        <g className="proc-shoot" data-mover="shooting-star">
          <Stroke d="M320 80l30 -16" stroke="#fff" width={2} />
        </g>
      ) : (
        <>
          <Cloud x={90} y={120} size={0.5} fill={c.cloud} seed={3} duration={60} opacity={0.8} />
          <Cloud x={250} y={190} size={0.45} fill={c.cloud} seed={6} duration={70} opacity={0.7} />
          {BIRDS.map(([x, y], i) => (
            <g
              key={i}
              className="place-drift"
              data-mover="bird"
              style={{ animationDuration: seconds(30 + i * 3), animationDelay: seconds(-i * 2) }}
            >
              <Stroke
                d={`M${String(x)} ${String(y)}q5 -5 10 0q5 -5 10 0`}
                stroke={birdInk}
                width={2}
              />
            </g>
          ))}
        </>
      ),
  }
}
