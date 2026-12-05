import { Fragment, type ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { f, pts, rng, rough, wob, type Point } from "../draw/paths"
import { Halo } from "./halo"
import { BAR, pick, SHELF } from "./palette"

// bar-parts.js: the backlit bottle shelves behind the bar.

/** A bottle's outline: body, shoulders, neck. */
export function bottlePts(
  x: number,
  y: number,
  w: number,
  h: number,
  nw: number,
  sh = 0.58
): Point[] {
  return pts([
    x - w / 2,
    y,
    x - w / 2,
    y - h * sh,
    x - nw / 2,
    y - h * 0.78,
    x - nw / 2,
    y - h,
    x + nw / 2,
    y - h,
    x + nw / 2,
    y - h * 0.78,
    x + w / 2,
    y - h * sh,
    x + w / 2,
    y,
  ])
}

/** The backlit shelves of bottles behind the bar. */
export function BackBar(props: {
  x0: number
  x1: number
  y0: number
  y1: number
  rows: number
  seed: number
}): ReactNode {
  const { x0, x1, y0, y1, rows, seed } = props
  const next = rng(seed)
  const shelf = (y1 - y0) / rows
  const shelves: ReactNode[] = []
  for (let k = 1; k <= rows; k++) {
    const ys = y0 + k * shelf - 6
    const bottles: ReactNode[] = []
    for (let x = x0 + 8; x < x1 - 12;) {
      const w = 9 + next() * 9
      const h = shelf * (0.5 + next() * 0.32)
      const colour = pick(SHELF, next())
      bottles.push(
        <Fragment key={x}>
          <Fill
            d={wob(bottlePts(x + w / 2, ys, w, h, w * 0.36), 0.4, seed + k * 400 + Math.floor(x))}
            fill={colour}
            opacity={0.92}
          />
          <Stroke
            d={path`M${f(x + w * 0.78)} ${f(ys - 2)}V${f(ys - h * 0.56)}`}
            stroke={BAR.glow2}
            width={1.6}
            opacity={0.7}
          />
        </Fragment>
      )
      x += w + 2 + next() * 5
    }
    shelves.push(
      <Fragment key={k}>
        {bottles}
        <Fill
          d={rough(pts([x0, ys, x1, ys, x1, ys + 7, x0, ys + 7]), 0.8, seed + k)}
          fill={BAR.woodDk}
        />
        <Stroke d={path`M${x0} ${ys}H${x1}`} stroke={BAR.glow2} width={1.4} opacity={0.8} />
      </Fragment>
    )
  }
  return (
    <>
      <Fill d={rough(pts([x0, y0, x1, y0, x1, y1, x0, y1]), 1.5, seed)} fill="#d89848" />
      {Array.from({ length: 7 }, (_, i) => (
        <Halo
          key={i}
          x={x0 + ((i + 0.5) * (x1 - x0)) / 7}
          y={(y0 + y1) / 2}
          rx={(x1 - x0) / 11}
          ry={(y1 - y0) * 0.45}
          colour={BAR.glow2}
          opacity={0.7}
        />
      ))}
      {shelves}
      <Fill
        d={rough(
          pts([x0 - 10, y0 - 12, x1 + 10, y0 - 12, x1 + 10, y0 + 2, x0 - 10, y0 + 2]),
          1,
          seed + 9
        )}
        fill={BAR.woodDk}
      />
    </>
  )
}
