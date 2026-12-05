import { Fragment, type ReactNode } from "react"
import { at, Fill, path, Stroke } from "../draw/paint"
import { blob, f, rng, rough, wob, pts } from "../draw/paths"

// traffic.js: people, shopfronts and overhead wires. Colour boards, no words.

const SKIN = "#8a5a3c"
const HAIR = "#2a1e1a"

/** A standing person, side-on, maybe holding a tumbler. */
export function Person(props: {
  x: number
  y: number
  scale: number
  shirt: string
  legs: string
  seed: number
  cup?: boolean
}): ReactNode {
  const { x, y, scale, shirt, legs, seed, cup = true } = props
  return (
    <g transform={at(x, y, scale)}>
      <Fill d={wob(pts([-9, 0, -5, -56, 7, -56, 10, 0]), 1, seed)} fill={legs} />
      <Fill d={wob(pts([-12, -54, 12, -54, 10, -100, -10, -100]), 1, seed + 1)} fill={shirt} />
      <Fill d={blob(0, -112, 10, 12, 0.6, seed + 2)} fill={SKIN} />
      <Fill d={blob(-1, -119, 10, 6, 0.5, seed + 3)} fill={HAIR} />
      {cup ? (
        <>
          <Stroke d="M6 -86L18 -98" stroke={SKIN} width={5} />
          <Fill
            d={rough(pts([16, -104, 24, -104, 23, -92, 17, -92]), 0.4, seed + 4)}
            fill="#c8ccd0"
          />
        </>
      ) : null}
    </g>
  )
}

const WALLS = ["#e8c46a", "#9fc8b4", "#e89a7a", "#d8d0c0", "#a8b8d8", "#e8b4b8"] as const
const BOARDS = ["#c0392b", "#2f6a9a", "#e0a020", "#2f8a5a", "#8e3a8a"] as const
const pick = <T,>(list: readonly T[], at: number, fallback: T): T =>
  list[Math.floor(at * list.length)] ?? fallback

/** A row of shopfronts: blank colour boards, shutters up or down. */
export function Shops(props: {
  x0: number
  x1: number
  y: number
  h: number
  seed: number
  lit?: boolean
}): ReactNode {
  const { x0, x1, y, h, seed, lit = false } = props
  const next = rng(seed)
  const shops: ReactNode[] = []
  for (let x = x0; x < x1;) {
    const w = 120 + next() * 90
    const hh = h * (0.8 + next() * 0.35)
    const wall = pick(WALLS, next(), "#e8c46a")
    const s = seed + Math.floor(x)
    const board = rough(
      pts([
        x + 8,
        y - hh * 0.56,
        x + w - 8,
        y - hh * 0.56,
        x + w - 8,
        y - hh * 0.44,
        x + 8,
        y - hh * 0.44,
      ]),
      1,
      s + 1
    )
    const boardColour = pick(BOARDS, next(), "#c0392b")
    const open = next() < 0.5
    const shutterTop = y - hh * 0.4
    const shutter = Array.from(
      { length: 6 },
      (_, i) => path`M${x + 12} ${f(shutterTop + i * hh * 0.066)}H${x + w - 12}`
    ).join("")
    shops.push(
      <Fragment key={x}>
        <Fill d={rough(pts([x, y, x + w, y, x + w, y - hh, x, y - hh]), 1.4, s)} fill={wall} />
        <Fill d={board} fill={boardColour} />
        <Fill
          d={rough(
            pts([x + 10, y, x + w - 10, y, x + w - 10, shutterTop, x + 10, shutterTop]),
            1,
            s + 2
          )}
          fill={open ? (lit ? "#ffd98a" : "#4a3a32") : "#a8a4a8"}
        />
        {open ? null : <Stroke d={shutter} stroke="#8a868c" width={2} />}
        {[0, 1].map((k) => {
          const left = x + 18 + (k * (w - 18)) / 2
          const right = x + (w - 18) / 2 + (k * (w - 18)) / 2
          return (
            <Fill
              key={k}
              d={rough(
                pts([
                  left,
                  y - hh * 0.9,
                  right,
                  y - hh * 0.9,
                  right,
                  y - hh * 0.66,
                  left,
                  y - hh * 0.66,
                ]),
                1,
                s + 3 + k
              )}
              fill="#5a6a78"
              opacity={0.8}
            />
          )
        })}
      </Fragment>
    )
    x += w
  }
  return shops
}

/** Two sagging overhead wires across the scene. */
export function Wires({ y, colour = "#2a2a30" }: { y: number; colour?: string }): ReactNode {
  return (
    <>
      <Stroke
        d={path`M-20 ${y}Q400 ${y + 30} 800 ${y + 6}T1620 ${y + 10}`}
        stroke={colour}
        width={2}
      />
      <Stroke
        d={path`M-20 ${y + 18}Q500 ${y + 50} 900 ${y + 24}T1620 ${y + 30}`}
        stroke={colour}
        width={2}
      />
    </>
  )
}
