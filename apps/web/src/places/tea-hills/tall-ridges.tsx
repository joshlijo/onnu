import type { ReactNode } from "react"
import { Fill } from "../draw/paint"
import { blob, pts, rng, smooth, wob } from "../draw/paths"
import type { TimeBand } from "../time-band"
import type { TeaPalette } from "./palettes"
import { MistBand, RidgeRows, RidgeTrees } from "./ridge-parts"

// D140 Munnar tea hills, drawn tall (tea-hills-tall-four.js): the five ridges and the dawn's sea of
// mist, with the hilltops standing out of it.

export const BASES = [250, 310, 370, 430, 490] as const
const AMPS = [10, 14, 16, 20, 22] as const
const ROW_XS = Array.from({ length: 7 }, (_, k) => -20 + k * 70)
const MIST_PUFF = { gap: 44, spread: 40, wide: 36, wideSpread: 40 }
const HILLTOPS = [
  [40, 486, 74, 36],
  [196, 470, 52, 26],
  [330, 494, 66, 30],
] as const
export const ridgeY = (i: number, x: number): number =>
  (BASES[i] ?? 0) + Math.sin(x / 90 + i * 1.7) * (AMPS[i] ?? 0)

function Ridge({ i, p }: { i: number; p: TeaPalette }): ReactNode {
  const points: [number, number][] = [[-30, 860]]
  for (let x = -30; x <= 420; x += 50)
    points.push([x, ridgeY(i, x) + (rng(i * 9 + x + 99)() - 0.5) * 6])
  points.push([420, 860])
  return <Fill d={smooth(points, true)} fill={p.hills[i] ?? p.sky} />
}

/** The dawn sea of mist: three tinted layers, the hilltops standing out of the top one. */
function MistSea({ p }: { p: TeaPalette }): ReactNode {
  return (
    <g data-part="mist-sea">
      <Fill
        d={wob(pts([-20, 446, 410, 440, 410, 860, -20, 860]), 5, 330)}
        fill={p.mist}
        opacity={0.95}
      />
      <Fill
        d={wob(pts([-20, 446, 410, 440, 410, 464, -20, 470]), 3, 331)}
        fill={p.sun.halo}
        opacity={0.32}
      />
      {HILLTOPS.map(([x, y, rx, ry], k) => (
        <g key={k} data-part="hilltop">
          <Fill
            d={blob(x, y + ry * 0.6, rx, ry, 2, 340 + k, 12)}
            fill={p.hills[3 + (k % 2)] ?? p.tree}
          />
          <Fill
            d={blob(x - rx * 0.2, y + ry * 0.3, rx * 0.5, ry * 0.4, 1, 345 + k, 10)}
            fill={p.tree}
            opacity={0.5}
          />
        </g>
      ))}
      <Fill
        d={wob(pts([-20, 560, 410, 552, 410, 860, -20, 860]), 6, 332)}
        fill="#dfe4ee"
        opacity={0.8}
      />
      <Fill
        d={wob(pts([-20, 690, 410, 680, 410, 860, -20, 860]), 6, 333)}
        fill="#cfd7e6"
        opacity={0.75}
      />
      {[
        [120, 520, 80, 10],
        [300, 610, 90, 12],
        [90, 730, 100, 14],
      ].map(([x, y, rx, ry], k) => (
        <Fill
          key={k}
          d={blob(x ?? 0, y ?? 0, rx ?? 0, ry ?? 0, 3, 350 + k, 12)}
          fill="#fff"
          opacity={0.7}
        />
      ))}
    </g>
  )
}

export function Ridges({ p, band }: { p: TeaPalette; band: TimeBand }): ReactNode {
  const dawn = band === "morning"
  const night = band === "night"
  const count = dawn ? 3 : 5
  const ridge = (i: number) => (x: number) => ridgeY(i, x)
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <g key={i}>
          <Ridge i={i} p={p} />
          {i < 4 ? (
            <RidgeTrees
              ridge={ridge(i)}
              index={i}
              p={p}
              from={6}
              until={400}
              gap={18}
              gapSpread={22}
              size={3}
              sizeSpread={3}
              sizePerRidge={0.9}
              jitter={0.6}
              opacity={0.3}
            />
          ) : null}
          {i >= 1 && i < 3 ? (
            <RidgeRows
              ridge={ridge(i)}
              seed={i * 5 + 2}
              from={14}
              to={40}
              step={13}
              xs={ROW_XS}
              jitter={4}
              stroke={p.row}
              width={2}
              opacity={night ? 0.3 : 0.34}
            />
          ) : null}
          {i < 4 && p.mistOpacity > 0 && !dawn ? (
            <MistBand
              by={BASES[i] ?? 0}
              index={i}
              p={p}
              deep={false}
              from={-300}
              until={700}
              puff={MIST_PUFF}
            />
          ) : null}
        </g>
      ))}
      {dawn ? (
        <>
          {[0, 1, 2].map((i) => (
            <MistBand
              key={i}
              by={(BASES[i] ?? 0) + 20}
              index={i}
              p={p}
              deep={false}
              from={-300}
              until={700}
              puff={MIST_PUFF}
            />
          ))}
          <MistSea p={p} />
        </>
      ) : (
        <>
          <RidgeRows
            ridge={ridge(3)}
            seed={17}
            from={12}
            to={90}
            step={22}
            xs={ROW_XS}
            jitter={4}
            stroke={p.row}
            width={3}
            opacity={night ? 0.45 : 0.62}
          />
          <RidgeRows
            ridge={ridge(4)}
            seed={22}
            from={14}
            to={330}
            step={34}
            xs={ROW_XS}
            jitter={4}
            stroke={p.row}
            width={4.5}
            opacity={night ? 0.5 : 0.7}
          />
        </>
      )}
    </>
  )
}
