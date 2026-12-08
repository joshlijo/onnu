import type { ReactNode } from "react"
import { Fill, Stroke, seconds } from "../draw/paint"
import { pts, rng, rough, smooth } from "../draw/paths"
import type { TeaPalette } from "./palettes"
import { MistBand, RidgeRows, RidgeTrees } from "./ridge-parts"

// D123 Munnar tea hills, wide (p2.js thWide): the five ridges going back with their rows of tea,
// bushes, shrines, birds and mist.

const RIDGES = [
  { by: 330, amp: 0.9 },
  { by: 420, amp: 1.2 },
  { by: 510, amp: 1.4 },
  { by: 610, amp: 1.6 },
  { by: 720, amp: 1.8 },
] as const
const WAVE = 34
const ROW_XS = Array.from({ length: 15 }, (_, k) => -20 + k * 120)

export const ridgeY = (i: number, x: number): number => {
  const ridge = RIDGES[i]
  if (ridge === undefined) return 0
  return ridge.by + Math.sin(x / 260 + i * 1.7) * WAVE * ridge.amp
}

function Ridge({ i, p }: { i: number; p: TeaPalette }): ReactNode {
  const points: [number, number][] = [[-40, 900]]
  for (let x = -40; x <= 1640; x += 160)
    points.push([x, ridgeY(i, x) + (rng(i * 9 + x)() - 0.5) * 14])
  points.push([1640, 900])
  return <Fill d={smooth(points, true)} fill={p.hills[i] ?? p.sky} />
}

function Rows(props: {
  i: number
  seed: number
  from: number
  to: number
  step: number
  stroke: string
  width: number
  opacity: number
}): ReactNode {
  const { i, seed, ...rest } = props
  const ridge = RIDGES[i]
  const amp = (ridge?.amp ?? 1) * WAVE
  return (
    <RidgeRows
      ridge={(x) => (ridge?.by ?? 0) + Math.sin(x / 230 + seed) * amp}
      seed={seed}
      xs={ROW_XS}
      jitter={6}
      {...rest}
    />
  )
}

function Shrines({ p, night }: { p: TeaPalette; night: boolean }): ReactNode {
  return (
    <>
      <Stroke
        d="M940 560q50 -12 30 -34t60 -26t-20 -30t50 -24"
        stroke={night ? "#6a84b0" : "#f2ead0"}
        width={3}
        opacity={night ? 0.4 : 0.7}
      />
      <Fill
        d={rough(pts([1120, 448, 1146, 448, 1146, 430, 1133, 420, 1120, 430]), 0.5, 70)}
        fill={p.wall}
      />
      <Fill
        d={rough(pts([1330, 470, 1352, 470, 1352, 454, 1341, 446, 1330, 454]), 0.5, 71)}
        fill={p.wall}
      />
      <Fill d={rough(pts([1112, 430, 1133, 414, 1154, 430]), 0.5, 72)} fill={p.roof} />
    </>
  )
}

export function Ridges({ p, night }: { p: TeaPalette; night: boolean }): ReactNode {
  return RIDGES.map(({ by }, i) => (
    <g key={i}>
      <Ridge i={i} p={p} />
      {i < 4 ? (
        <RidgeTrees
          ridge={(x) => ridgeY(i, x)}
          index={i}
          p={p}
          from={20}
          until={1600}
          gap={38}
          gapSpread={40}
          size={5}
          sizeSpread={6}
          sizePerRidge={1.4}
          jitter={0.8}
          opacity={0.28}
        />
      ) : null}
      {i >= 1 && i < 3 ? (
        <Rows
          i={i}
          seed={i * 5 + 2}
          from={8}
          to={110}
          step={15}
          stroke={p.row}
          width={2.5}
          opacity={night ? 0.3 : 0.32}
        />
      ) : null}
      {i === 2 ? <Shrines p={p} night={night} /> : null}
      {i === 1 && !night
        ? [
            [300, 300],
            [360, 288],
            [420, 300],
          ].map(([x, y], k) => (
            <g
              key={k}
              className="place-drift"
              data-mover="bird"
              style={{ animationDuration: seconds(34 + k * 6) }}
            >
              <Stroke
                d={`M${String(x)} ${String(y)}q7 -7 14 0q7 -7 14 0`}
                stroke="#6e8a80"
                width={2.5}
              />
            </g>
          ))
        : null}
      {i >= 3 ? (
        <Rows
          i={i}
          seed={i * 5}
          from={16}
          to={200}
          step={26}
          stroke={p.row}
          width={5}
          opacity={night ? 0.5 : 0.7}
        />
      ) : null}
      {i < 4 && p.mistOpacity > 0 ? (
        <MistBand
          by={by}
          index={i}
          p={p}
          deep={p.mistOpacity > 0.6}
          from={-500}
          until={2100}
          puff={{ gap: 70, spread: 60, wide: 50, wideSpread: 60 }}
        />
      ) : null}
    </g>
  ))
}
