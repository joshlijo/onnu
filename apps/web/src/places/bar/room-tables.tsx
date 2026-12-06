import type { ReactNode } from "react"
import { at, Fill, Stroke } from "../draw/paint"
import { blob, f, rng, rough, wob, type Point } from "../draw/paths"
import type { TimeBand } from "../time-band"
import { bottlePts } from "./back-bar"
import type { Projector } from "./camera"
import { CROWD } from "./crowd"
import { BAR, pick, SHIRTS } from "./palette"
import { IronChair, SEATED_SCALE, Sitter } from "./room-sitters"
import { ChairBack } from "./seated"
import { FLOOR, ppm } from "./views"

// bar-eye-parts.js eyeTable and bar-eye-four.js roomTables: the room's marble tables at two
// depths, full, quiet or empty as the band's crowd says.

const TABLE_W = 0.7
const BEER = "#e0a030"
const FROTH = "#fff4dc"
const BEER_BOTTLE = "#3a5a2a"
const GLASSES = [-0.18, 0.1, -0.04, 0.2] as const
const BOTTLE_AT = 2

type Spot = { pr: Projector; X: number; Y: number; seed: number }

/** A marble table at eye level: a thin slab seen nearly edge-on, an iron stem, maybe beers. */
function Slab({ pr, X, Y, seed, beers }: Spot & { beers: boolean }): ReactNode {
  const h = TABLE_W / 2
  const a = pr(X - h, Y - h, 0)
  const b = pr(X + h, Y - h, 0)
  const c = pr(X + h, Y + h, 0)
  const d = pr(X - h, Y + h, 0)
  const k = ppm(pr, X, Y)
  const lip = 0.04 * k
  const m = pr(X, Y - h, 0)
  const next = rng(seed + 5)
  const glasses = beers
    ? GLASSES.map((dx, i) => {
        const p = pr(X + dx * TABLE_W, Y + (next() - 0.5) * TABLE_W * 0.4, 0)
        const s = k * 0.01
        if (i === BOTTLE_AT)
          return (
            <Fill
              key={i}
              d={wob(bottlePts(p[0], p[1], 7 * s, 26 * s, 3 * s), 0.3, seed + 30)}
              fill={BEER_BOTTLE}
            />
          )
        const glass: Point[] = [
          [p[0] - 3.4 * s, p[1] - 12 * s],
          [p[0] + 3.4 * s, p[1] - 12 * s],
          [p[0] + 3 * s, p[1]],
          [p[0] - 3 * s, p[1]],
        ]
        return (
          <g key={i}>
            <Fill d={rough(glass, 0.3, seed + 20 + i, true, 200)} fill={BEER} />
            <Fill
              d={blob(p[0], p[1] - 12 * s, 3.8 * s, 1.6 * s, 0.2, seed + 25 + i)}
              fill={FROTH}
            />
          </g>
        )
      })
    : null
  return (
    <>
      <Fill d={rough([d, c, b, a], 1, seed, true, 200)} fill={BAR.marble} />
      <Fill
        d={rough([a, b, [b[0], b[1] + lip], [a[0], a[1] + lip]], 0.6, seed + 1, true, 200)}
        fill={BAR.marbleSh}
      />
      <Stroke
        d={`M${String(f(m[0]))} ${String(f(m[1] + lip))}V${String(f(pr(X, Y, FLOOR)[1]))}`}
        stroke={BAR.iron}
        width={0.05 * k}
      />
      {glasses}
    </>
  )
}

/** A table of people: the far ones face us on iron chairs, the near ones show their backs. */
function FullTable({ pr, X, Y, seed, people }: Spot & { people: number }): ReactNode {
  const next = rng(seed)
  const far = people >= 2 ? [-0.18, 0.18] : [0]
  const near = people >= 3 ? (people >= 4 ? [-0.2, 0.2] : [0.2]) : []
  const facing = far.map((dx, i) => {
    const shirt = pick(SHIRTS, next())
    const long = next() < 0.4
    // The mockup draws a raised glass here too, never shown with chairs; the draw keeps the seeds in step.
    next()
    return (
      <Sitter
        key={dx}
        pr={pr}
        X={X + dx}
        Y={Y + TABLE_W * 0.6}
        shirt={shirt}
        seed={seed + i * 13}
        long={long}
        left={dx < 0}
        onChair
      />
    )
  })
  const backs = near.map((dx, i) => {
    const shirt = pick(SHIRTS, next())
    const long = next() < 0.4
    const Yb = Y - TABLE_W * 0.62
    return (
      <g key={dx}>
        <Sitter
          pr={pr}
          X={X + dx}
          Y={Yb}
          shirt={shirt}
          seed={seed + 50 + i * 7}
          back
          long={long}
          left={dx < 0}
        />
        <IronChair pr={pr} X={X + dx} Y={Yb} seed={seed + 60 + i} />
      </g>
    )
  })
  return (
    <>
      {facing}
      <Slab pr={pr} X={X} Y={Y} seed={seed + 1} beers />
      {backs}
    </>
  )
}

/** A table nobody is at: chairs behind it, or at opening time turned over on top. */
function EmptyTable({ pr, X, Y, seed, upturned }: Spot & { upturned: boolean }): ReactNode {
  const slab = <Slab pr={pr} X={X} Y={Y} seed={seed + 1} beers={false} />
  if (!upturned)
    return (
      <>
        {[-0.2, 0.2].map((dx, i) => (
          <IronChair key={dx} pr={pr} X={X + dx} Y={Y + TABLE_W * 0.62} seed={seed + 5 + i} />
        ))}
        {slab}
      </>
    )
  const s = ppm(pr, X, Y) * SEATED_SCALE
  return (
    <>
      {slab}
      {[-0.18, 0.18].map((dx, i) => {
        const p = pr(X + dx, Y, 0)
        return (
          <g key={dx} transform={at(f(p[0]), f(p[1]), 1, -1)}>
            <ChairBack x={0} y={0} s={s} seed={seed + 5 + i} />
          </g>
        )
      })}
    </>
  )
}

const FAR_ROW = [
  [-3.4, 6.2],
  [-1, 6.4],
  [2.2, 6],
  [4, 6.6],
] as const
const MID_ROW = [
  [-2.6, 4.2],
  [2.8, 4],
  [0.4, 4.6],
] as const

export function RoomTables({ pr, band }: { pr: Projector; band: TimeBand }): ReactNode {
  const crowd = CROWD[band]
  const row = (
    spots: readonly (readonly [number, number])[],
    people: readonly number[],
    base: number
  ): ReactNode[] =>
    spots.map(([X, Y], i) => {
      const n = people[i] ?? 0
      const seed = base + i * 17
      return n > 0 ? (
        <FullTable key={seed} pr={pr} X={X} Y={Y} seed={seed} people={n} />
      ) : (
        <EmptyTable key={seed} pr={pr} X={X} Y={Y} seed={seed} upturned={band === "morning"} />
      )
    })
  return (
    <>
      {row(FAR_ROW, crowd.far, 1300)}
      {row(MID_ROW, crowd.mid, 1400)}
    </>
  )
}
