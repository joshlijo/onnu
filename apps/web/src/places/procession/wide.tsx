import { Fill, Stroke, seconds } from "../draw/paint"
import { blob, marks } from "../draw/paths"
import { Cloud, Palm } from "../draw/scenery"
import type { PlaceScene } from "../place-band"
import type { TimeBand } from "../time-band"
import { Stall, Torch } from "./buildings"
import { Elephant } from "./elephant"
import { Gate, LampTower } from "./gate-tower"
import { PROC_PALETTES, UMBRELLAS } from "./palettes"
import { Crowd, Drummer } from "./people"
import { FarPalms, Ground, Sky } from "./wide-backdrop"

// D123 temple procession, wide (proc4.js procScene): three caparisoned elephants in a row on the right
// with chenda drummers at their feet, the gate and the lamp tower on the left, the snack stall at the
// far left. The umbrellas twirl and the whisks wave; flames flicker at night.

const ELEPHANTS = [
  { x: 1130, y: 782, s: 0.6, seed: 60 },
  { x: 1300, y: 792, s: 0.66, seed: 70 },
  { x: 1475, y: 802, s: 0.72, seed: 80 },
] as const
const UMBRELLA_ORDER = [1, 0, 2] as const
const DRUMMERS = 9
const BIRDS = [
  [700, 220],
  [736, 238],
  [770, 214],
] as const

export function wideScene(band: TimeBand): PlaceScene {
  const c = PROC_PALETTES[band]
  const night = band === "night"
  const birdInk = band === "day" ? "#3a3a40" : "#4a3048"
  return {
    edge: 3,
    grain: 0.26,
    art: () => (
      <>
        <Sky c={c} night={night} />
        <FarPalms c={c} />
        <Ground c={c} />
        <Gate x={330} y={720} s={0.95} seed={30} lit={night} c={c} />
        <LampTower x={560} y={730} s={1} lit={c.lit} seed={40} c={c} />
        <Palm x={40} y={760} h={420} lean={40} trunk={c.trunk} leaf={c.leaf} seed={3} />
        <Palm
          x={1590}
          y={760}
          h={380}
          lean={-50}
          trunk={c.trunk}
          leaf={c.leaf}
          seed={4}
          scale={0.9}
        />
        {band === "day" ? (
          <>
            <Fill d={blob(1300, 800, 300, 14, 3, 41)} fill="#7a4a30" opacity={0.35} />
            <Fill d={blob(330, 724, 170, 8, 2, 42)} fill="#7a4a30" opacity={0.3} />
          </>
        ) : null}
        {band === "morning" ? (
          <Stroke
            d={marks(0, 300, 1600, 300, 6, 43, 600, 0.35, 0.02)}
            stroke="#fff4d8"
            width={60}
            opacity={0.07}
          />
        ) : null}
        <Crowd from={470} until={1060} y={740} seed={50} count={40} s={0.9} c={c} />
        {ELEPHANTS.map((e, i) => (
          <Elephant
            key={e.seed}
            x={e.x}
            y={e.y}
            s={e.s}
            col={UMBRELLAS[UMBRELLA_ORDER[i] ?? 0]}
            seed={e.seed}
            c={c}
          />
        ))}
        {Array.from({ length: DRUMMERS }, (_, i) => (
          <Drummer
            key={i}
            x={1040 + i * 62}
            y={872 - (i % 2) * 6}
            s={1.05}
            seed={90 + i}
            up={i % 2 === 1}
            c={c}
          />
        ))}
        <Stall x={150} y={846} s={1.05} seed={120} c={c} />
        {night ? (
          <>
            <Torch x={1010} y={860} h={150} />
            <Torch x={1590} y={860} h={150} />
            <Torch x={620} y={760} h={110} />
          </>
        ) : null}
      </>
    ),
    movers: () =>
      night ? (
        <g className="proc-shoot" data-mover="shooting-star">
          <Stroke d="M420 120l34 -18" stroke="#fff" width={2} />
        </g>
      ) : (
        <>
          <Cloud x={560} y={150} size={1.1} fill={c.cloud} seed={3} duration={60} opacity={0.8} />
          <Cloud x={1040} y={110} size={0.8} fill={c.cloud} seed={6} duration={70} opacity={0.7} />
          {BIRDS.map(([x, y], i) => (
            <g
              key={i}
              className="place-drift"
              data-mover="bird"
              style={{ animationDuration: seconds(30 + i * 3), animationDelay: seconds(-i * 2) }}
            >
              <Stroke
                d={`M${String(x)} ${String(y)}q8 -8 16 0q8 -8 16 0`}
                stroke={birdInk}
                width={3}
              />
            </g>
          ))}
        </>
      ),
  }
}
