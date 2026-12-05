import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, marks, pts, rng, rough, wob } from "../draw/paths"

// The park at midday (coffee-day.js): old rain trees, sun spots, a gazebo, a palm squirrel.

/** An old rain tree trunk: thick, grooved bark, roots spreading into the ground. */
export function OldTrunk(props: {
  x: number
  y: number
  w: number
  h: number
  seed: number
  lean?: number
}): ReactNode {
  const { x, y, w, h, seed, lean = 0 } = props
  return (
    <>
      <Fill
        d={wob(
          pts([
            x - w * 0.9,
            y + 10,
            x - w * 0.5,
            y - 20,
            x - w * 0.42,
            y - h * 0.5,
            x - w * 0.5 + lean,
            y - h,
            x + w * 0.5 + lean,
            y - h,
            x + w * 0.42,
            y - h * 0.5,
            x + w * 0.5,
            y - 20,
            x + w,
            y + 12,
          ]),
          3,
          seed
        )}
        fill="#4a3a32"
      />
      <Fill
        d={wob(
          pts([
            x - w * 0.3,
            y - 10,
            x - w * 0.28,
            y - h * 0.6,
            x - w * 0.32 + lean,
            y - h,
            x - w * 0.12 + lean,
            y - h,
            x - w * 0.08,
            y - h * 0.6,
            x - w * 0.1,
            y - 10,
          ]),
          2,
          seed + 1
        )}
        fill="#6a564a"
        opacity={0.7}
      />
      <Stroke
        d={marks(x - w * 0.4, y - h, w * 0.8, h, 30, seed + 2, h * 0.2, -Math.PI / 2, 0.08)}
        stroke="#2e241e"
        width={3}
        opacity={0.6}
      />
    </>
  )
}

/** An Indian palm squirrel: grey-brown, three pale stripes, bushy tail. */
export function Squirrel(): ReactNode {
  return (
    <>
      <Fill d={blob(0, -8, 16, 8, 0.6, 951)} fill="#8a7462" />
      <Stroke d="M-8 -12h14M-8 -9h14" stroke="#e8dcc4" width={1.4} />
      <Fill d={blob(15, -11, 6, 5, 0.4, 952)} fill="#8a7462" />
      <Fill d="M20 -12l5 1-5 2z" fill="#5a4a3e" />
      <Fill
        d={wob(pts([-14, -8, -30, -20, -38, -34, -30, -30, -18, -14]), 1, 953)}
        fill="#9a8472"
      />
      <Stroke d="M-6 -2l-3 5M8 -2l3 5" stroke="#5a4a3e" width={2} />
    </>
  )
}

/** Dapples of sun through the leaves. */
export function SunSpots(props: {
  x0: number
  y0: number
  w: number
  h: number
  count: number
  seed: number
  colour: string
  opacity: number
}): ReactNode {
  const { x0, y0, w, h, count, seed, colour, opacity } = props
  const next = rng(seed)
  return Array.from({ length: count }, (_, i) => {
    const shape = blob(
      x0 + next() * w,
      y0 + next() * h,
      10 + next() * 34,
      3 + next() * 7,
      2,
      seed + i,
      10
    )
    return (
      <Fill
        key={i}
        d={shape}
        fill={colour}
        opacity={Number((opacity * (0.6 + next() * 0.4)).toFixed(2))}
      />
    )
  })
}

/** A small park gazebo. */
export function Gazebo({ x, y }: { x: number; y: number }): ReactNode {
  return (
    <>
      <Fill
        d={rough(pts([x - 60, y, x + 60, y, x + 60, y - 10, x - 60, y - 10]), 1, 961)}
        fill="#e8e0d0"
      />
      <Stroke
        d={path`M${x - 48} ${y - 10}V${y - 70}M${x - 16} ${y - 10}V${y - 70}M${x + 16} ${y - 10}V${y - 70}M${x + 48} ${y - 10}V${y - 70}`}
        stroke="#f4eee2"
        width={7}
      />
      <Fill d={wob(pts([x - 66, y - 68, x, y - 112, x + 66, y - 68]), 1, 962)} fill="#b4503c" />
      <Fill d={blob(x, y - 114, 5, 7, 0.4, 963)} fill="#e0b048" />
    </>
  )
}
