import type { ReactNode } from "react"
import { path, Stroke } from "../draw/paint"
import { f } from "../draw/paths"
import { Halo } from "./halo"
import { BAR } from "./palette"

// bar-parts.js chandelier: a black iron ring of globe bulbs, the far ones drawn first.

const LIGHT = "#ffcf6b"
type Bulb = readonly [number, number, number]

function GlobeBulb({ bulb, s }: { bulb: Bulb; s: number }): ReactNode {
  const [bx, by, z] = bulb
  const yy = by - 30 * s
  return (
    <>
      <Stroke
        d={path`M${f(bx)} ${f(by)}q${f(-10 * s)} ${f(-8 * s)} 0 ${f(-22 * s)}`}
        stroke={BAR.iron}
        width={3 * s}
      />
      <Halo
        x={bx}
        y={yy - 6 * s}
        rx={30 * s}
        ry={30 * s}
        colour={LIGHT}
        opacity={z < 0 ? 0.35 : 0.6}
      />
      <circle cx={f(bx)} cy={f(yy - 6 * s)} r={f(9 * s)} fill={z < 0 ? "#f6d48a" : "#fff4cc"} />
    </>
  )
}

type Place = { x: number; y: number; s: number }

/** The light around the lamp. The phone's moves with the element that holds it (D281). */
export function ChandelierGlow({
  x,
  y,
  s,
  ...moving
}: Place & { className?: string; mover?: string }): ReactNode {
  return (
    <Halo
      x={x}
      y={y - 20 * s}
      rx={260 * s}
      ry={190 * s}
      colour={LIGHT}
      opacity={0.22}
      {...moving}
    />
  )
}

/** The iron ring and its bulbs, which hang still. */
export function ChandelierLamp({ x, y, s, count = 8 }: Place & { count?: number }): ReactNode {
  const bulbs: Bulb[] = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2
    return [x + Math.cos(a) * 90 * s, y + Math.sin(a) * 16 * s, Math.sin(a)]
  })
  const top = f(y - 56 * s)
  return (
    <>
      <Stroke d={path`M${x} 0V${top}`} stroke={BAR.iron} width={3 * s} dash="6 3" />
      {bulbs
        .filter((b) => b[2] < 0)
        .map((b) => (
          <GlobeBulb key={b[0]} bulb={b} s={s} />
        ))}
      {bulbs.map(([px, py], i) => (
        <Stroke
          // Bulbs on opposite sides of the ring share an x, so only the place on the ring is unique.
          key={i}
          d={path`M${x} ${top}L${f(px)} ${f(py)}`}
          stroke={BAR.iron}
          width={1.6 * s}
          opacity={0.8}
        />
      ))}
      <ellipse
        cx={x}
        cy={y}
        rx={f(90 * s)}
        ry={f(16 * s)}
        fill="none"
        stroke={BAR.iron}
        strokeWidth={f(5 * s)}
      />
      <ellipse cx={x} cy={top} rx={f(14 * s)} ry={f(4 * s)} fill={BAR.iron} />
      {bulbs
        .filter((b) => b[2] >= 0)
        .map((b) => (
          <GlobeBulb key={b[0]} bulb={b} s={s} />
        ))}
    </>
  )
}

/** The wide room's chandelier, its glow breathing behind it. */
export function Chandelier(place: Place): ReactNode {
  return (
    <>
      <ChandelierGlow {...place} className="bar-glow" mover="chandelier-glow" />
      <ChandelierLamp {...place} />
    </>
  )
}
