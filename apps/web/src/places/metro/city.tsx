import { Fragment, type ReactNode } from "react"
import { Fill } from "../draw/paint"
import { f, pts, rng, rough } from "../draw/paths"
import type { MetroPalette } from "./palettes"

// p5.js mtCity and mtTrain: the skyline and the three-car purple train.

const CITY_FROM = -20
const CITY_TO = 1640
const AREA_PER_WINDOW = 1600
const CARS = 3
const CAR_PITCH = 186
const CAR_WINDOWS = 5

/** The skyline along y0: buildings alternate far and near, lit windows by the band's fraction. */
export function City(props: { p: MetroPalette; y0: number; seed: number }): ReactNode {
  const { p, y0, seed } = props
  const next = rng(seed)
  const out: ReactNode[] = []
  let x = CITY_FROM
  for (let i = 0; x < CITY_TO; i++) {
    const w = 50 + next() * 80
    const h = 60 + next() * 200
    const y = y0 - h
    const wobble = (next() - 0.5) * 6
    const windows = p.lit ? Math.floor(((w * h) / AREA_PER_WINDOW) * p.litFraction) : 0
    out.push(
      <Fragment key={i}>
        <Fill
          d={rough(pts([x, y0, x, y, x + w, y + wobble, x + w, y0]), 1.4, seed + i)}
          fill={i % 2 ? p.near : p.far}
        />
        {Array.from({ length: windows }, (_, k) => (
          <rect
            key={k}
            x={f(x + 6 + next() * (w - 16))}
            y={f(y + 8 + next() * (h - 16))}
            width="5"
            height="6"
            fill={p.litWindow}
            opacity={f(0.5 + next() * 0.5)}
          />
        ))}
      </Fragment>
    )
    x += w + next() * 10
  }
  return out
}

/** The train, its top-left corner at (x, y); the headlight glow lies under it at night. */
export function Train(props: { p: MetroPalette; x: number; y: number }): ReactNode {
  const { p, x, y } = props
  return (
    <>
      {Array.from({ length: CARS }, (_, c) => {
        const cx = x + c * CAR_PITCH
        return (
          <g key={c} data-part="train-car">
            <Fill
              d={rough(
                pts([
                  cx,
                  y + 64,
                  cx,
                  y + 8,
                  cx + 8,
                  y,
                  cx + 172,
                  y,
                  cx + 180,
                  y + 8,
                  cx + 180,
                  y + 64,
                ]),
                1.5,
                40 + c
              )}
              fill={p.train}
            />
            <Fill
              d={rough(
                pts([cx, y + 40, cx + 180, y + 40, cx + 180, y + 50, cx, y + 50]),
                1,
                50 + c
              )}
              fill={p.stripe}
            />
            {Array.from({ length: CAR_WINDOWS }, (_, k) => (
              <Fill
                key={k}
                d={rough(
                  pts([
                    cx + 10 + k * 33,
                    y + 14,
                    cx + 36 + k * 33,
                    y + 14,
                    cx + 36 + k * 33,
                    y + 34,
                    cx + 10 + k * 33,
                    y + 34,
                  ]),
                  1,
                  60 + c * 9 + k
                )}
                fill={p.window}
              />
            ))}
          </g>
        )
      })}
      {p.lit ? (
        <Fill
          d={rough(pts([x, y + 68, x + 560, y + 68, x + 620, y + 170, x - 60, y + 170]), 3, 70)}
          fill="#ffe3a0"
          opacity={0.08}
        />
      ) : null}
    </>
  )
}
