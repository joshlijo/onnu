import { Fragment, type ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, pts, rng, rough, wob } from "../draw/paths"
import { bottlePts } from "./back-bar"
import { BAR, pick, SHIRTS } from "./palette"
import { BEER, FROTH } from "./people"
import { ChairBack, Seat } from "./seated"

// bar-parts.js tableGroup: another marble table in the room, its people, drinks and caddy.

const DRINKS = [
  [-28, BEER],
  [22, BEER],
  [-6, "#3a2a1a"],
] as const

export function TableGroup({
  x,
  y,
  s,
  seed,
  crowd = 3,
}: {
  x: number
  y: number
  s: number
  seed: number
  crowd?: number
}): ReactNode {
  const next = rng(seed)
  const far = crowd >= 2 ? [-26, 26] : [0]
  const near = crowd >= 3 ? (crowd >= 4 ? [-30, 30] : [next() < 0.5 ? -30 : 30]) : []
  const behind = far.map((dx, i) => {
    const shirt = pick(SHIRTS, next())
    const long = next() < 0.4
    const raise = next() < 0.35
    return (
      <Seat
        key={dx}
        x={x + dx * s}
        y={y + 4 * s}
        s={s * 0.95}
        shirt={shirt}
        seed={seed + i * 13}
        long={long}
        raise={raise}
        left={dx < 0}
      />
    )
  })
  const drinks = DRINKS.map(([dx, colour], i) => {
    const ix = x + dx * s
    const iy = y + 2 * s
    return i === 2 ? (
      <Fill
        key={dx}
        d={wob(bottlePts(ix, iy, 9 * s, 34 * s, 4 * s), 0.3, seed + 30)}
        fill="#3a5a2a"
      />
    ) : (
      <Fragment key={dx}>
        <Fill
          d={rough(
            pts([
              ix - 4 * s,
              iy - 14 * s,
              ix + 4 * s,
              iy - 14 * s,
              ix + 3.4 * s,
              iy,
              ix - 3.4 * s,
              iy,
            ]),
            0.3,
            seed + 20 + i
          )}
          fill={colour}
        />
        <Fill d={blob(ix, iy - 14 * s, 4.4 * s, 1.8 * s, 0.2, seed + 25 + i)} fill={FROTH} />
      </Fragment>
    )
  })
  const inFront = near.map((dx, i) => {
    const shirt = pick(SHIRTS, next())
    const long = next() < 0.4
    return (
      <Fragment key={dx}>
        <Seat
          x={x + dx * s}
          y={y + 46 * s}
          s={s * 1.06}
          shirt={shirt}
          seed={seed + 50 + i * 7}
          back
          long={long}
          left={dx < 0}
        />
        <ChairBack x={x + dx * s} y={y + 46 * s} s={s * 1.06} seed={seed + 60 + i} />
      </Fragment>
    )
  })
  return (
    <>
      {behind}
      <Fill
        d={rough(
          pts([
            x - 54 * s,
            y - 6 * s,
            x + 54 * s,
            y - 6 * s,
            x + 60 * s,
            y + 10 * s,
            x - 60 * s,
            y + 10 * s,
          ]),
          1,
          seed + 1
        )}
        fill={BAR.marble}
      />
      <Fill
        d={rough(
          pts([
            x - 60 * s,
            y + 10 * s,
            x + 60 * s,
            y + 10 * s,
            x + 60 * s,
            y + 16 * s,
            x - 60 * s,
            y + 16 * s,
          ]),
          0.8,
          seed + 2
        )}
        fill={BAR.marbleSh}
      />
      <Stroke
        d={path`M${x} ${f(y + 16 * s)}V${f(y + 62 * s)}M${f(x - 18 * s)} ${f(y + 64 * s)}H${f(x + 18 * s)}`}
        stroke={BAR.iron}
        width={4 * s}
      />
      {drinks}
      <Fill
        d={rough(
          pts([
            x + 30 * s,
            y - 6 * s,
            x + 42 * s,
            y - 6 * s,
            x + 42 * s,
            y + 1 * s,
            x + 30 * s,
            y + 1 * s,
          ]),
          0.3,
          seed + 40
        )}
        fill={BAR.yellow}
      />
      <Fill d={blob(x + 10 * s, y + 5 * s, 13 * s, 3 * s, 0.3, seed + 41)} fill="#c8ccd0" />
      {inFront}
    </>
  )
}
