import { Fragment, type ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, f, pts, rng, rough } from "../draw/paths"
import type { GroundShape } from "./ground-shapes"
import type { MetroPalette } from "./palettes"

// The viaduct, the hedge, the road and the lamps (p5.js mtWide, metro-tall-four.js), drawn the same
// way wide and tall; only the numbers differ.

const LAMP = "#ffd36b"
const NIGHT_LINE = "#6a5a8a"
const DAY_LINE = "#d8d0c0"
const SHADE = "#2a2440"

/** The deck, its pillars and caps standing down to the ground. */
export function Viaduct({
  p,
  g,
  shade,
}: {
  p: MetroPalette
  g: GroundShape
  shade: boolean
}): ReactNode {
  const pillars: ReactNode[] = []
  for (let x = g.pillarFrom; x < g.width + 100; x += g.pillarStep) {
    pillars.push(
      <Fragment key={x}>
        <Fill
          d={rough(
            pts([
              x - g.pillarHalf,
              g.pillarTop,
              x + g.pillarHalf,
              g.pillarTop,
              x + g.pillarFootHalf,
              g.pillarFoot,
              x - g.pillarFootHalf,
              g.pillarFoot,
            ]),
            1.5,
            x
          )}
          fill={p.pillar}
        />
        <Fill
          d={rough(
            pts([
              x - g.capHalf,
              g.pillarTop,
              x + g.capHalf,
              g.pillarTop,
              x + g.capFootHalf,
              g.pillarTop + g.capDepth,
              x - g.capFootHalf,
              g.pillarTop + g.capDepth,
            ]),
            1.5,
            x + 1
          )}
          fill={p.pillar}
        />
      </Fragment>
    )
  }
  return (
    <>
      <rect y={g.deckY} width={g.width} height={g.deckHeight} fill={p.track} />
      <Stroke
        d={`M0 ${String(g.deckY - 4)}H${String(g.width)}`}
        stroke={p.stripe}
        width={3}
        opacity={0.7}
      />
      {pillars}
      {shade ? (
        <rect y={g.pillarTop} width={g.width} height={g.shadeHeight} fill={SHADE} opacity={0.2} />
      ) : null}
    </>
  )
}

/** Two rows of hedge with flowers in them. */
export function Hedge({
  p,
  g,
  night,
}: {
  p: MetroPalette
  g: GroundShape
  night: boolean
}): ReactNode {
  const h = g.hedge
  const next = rng(31)
  const far: ReactNode[] = []
  for (let x = h.farFrom; x < h.end; x += h.farStep) {
    const r = h.farRadius[0] + next() * h.farRadius[1]
    far.push(
      <Fill
        key={x}
        d={blob(x, h.farY[0] + next() * h.farY[1], r, r * 0.8, 3, x + h.seedShift, 14)}
        fill={p.hedgeFar}
      />
    )
  }
  const near: ReactNode[] = []
  for (let x = h.nearFrom; x < h.end; x += h.nearStep) {
    const r = h.nearRadius[0] + next() * h.nearRadius[1]
    near.push(
      <Fill
        key={x}
        d={blob(x, h.nearY[0] + next() * h.nearY[1], r, r * 0.7, 2, x + 9 + h.seedShift, 12)}
        fill={p.hedgeNear}
      />
    )
  }
  const flowers = Array.from({ length: h.flowers }, (_, k) => {
    const x = next() * g.width
    const y = h.flowerY[0] + next() * h.flowerY[1]
    const r = 2.5 + next() * 3
    return (
      <circle
        key={k}
        cx={f(x)}
        cy={f(y)}
        r={f(r)}
        fill={k % 2 ? p.flowerA : p.flowerB}
        opacity={night ? 0.6 : 0.85}
      />
    )
  })
  return (
    <>
      {far}
      {near}
      {flowers}
    </>
  )
}

/** The road under the hedge. */
export function Road({
  p,
  g,
  night,
}: {
  p: MetroPalette
  g: GroundShape
  night: boolean
}): ReactNode {
  return (
    <>
      <rect y={g.roadY} width={g.width} height={g.roadHeight} fill={p.road} />
      <Stroke
        d={`M0 ${String(g.roadLineY)}H${String(g.width)}`}
        stroke={night ? NIGHT_LINE : DAY_LINE}
        width={4}
        dash={g.roadDash}
      />
    </>
  )
}

/** Deck lamps twinkling and headlights on the road, when the band is lit. */
export function Lights({ g }: { g: GroundShape }): ReactNode {
  return (
    <>
      {Array.from({ length: g.lampCount }, (_, i) => (
        <circle
          key={i}
          className={i % 3 ? undefined : "place-twinkle"}
          data-mover={i % 3 ? undefined : "lamp"}
          cx={g.lampFrom + i * g.lampStep}
          cy={g.lampY}
          r="3.4"
          fill={LAMP}
        />
      ))}
      {Array.from({ length: g.carCount }, (_, i) => (
        <rect
          key={i}
          x={g.carFrom + i * g.carStep}
          y={g.carY}
          width={g.carWidth}
          height="4"
          fill={i % 2 ? "#ff6a6a" : "#ffe9a0"}
          opacity=".9"
        />
      ))}
    </>
  )
}
