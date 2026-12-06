import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { f, pts, rng, rough } from "../draw/paths"
import { BAR } from "./palette"

// bar-parts.js: red brick, the back wall and the pillars, one side lit by the bar.

const COURSE = 13
const BRICK = 34

/** A brick wall or face, one side lit by the bar. */
export function Bricks(props: {
  x: number
  y: number
  w: number
  h: number
  seed: number
  lit: number
  litSide: 1 | -1
}): ReactNode {
  const { x, y, w, h, seed, lit, litSide } = props
  const next = rng(seed)
  let mortar = ""
  for (let k = 1; k * COURSE < h; k++) {
    const yy = y + k * COURSE
    mortar += path`M${x} ${f(yy)}H${x + w}`
    const off = k % 2 ? 0 : 17
    for (let jx = x + off + BRICK; jx < x + w; jx += BRICK)
      mortar += path`M${f(jx)} ${f(yy)}v${COURSE}`
  }
  const tinted: ReactNode[] = []
  for (let i = 0; i < (w * h) / 900; i++) {
    const bx = x + Math.floor((next() * w) / BRICK) * BRICK + (next() < 0.5 ? 0 : 17)
    const by = y + Math.floor((next() * h) / COURSE) * COURSE
    if (bx + 30 < x + w && by + COURSE < y + h) {
      const shape = rough(
        pts([bx + 2, by + 2, bx + 31, by + 2, bx + 31, by + COURSE - 1, bx + 2, by + COURSE - 1]),
        0.6,
        seed + i
      )
      const colour = next() < 0.5 ? BAR.brickLt : "#7e3424"
      tinted.push(
        <Fill key={i} d={shape} fill={colour} opacity={Number((0.4 + next() * 0.4).toFixed(2))} />
      )
    }
  }
  const litFace =
    litSide > 0
      ? pts([x + w * 0.62, y, x + w, y, x + w, y + h, x + w * 0.62, y + h])
      : pts([x, y, x + w * 0.38, y, x + w * 0.38, y + h, x, y + h])
  const shadeFace =
    litSide > 0
      ? pts([x, y, x + w * 0.16, y, x + w * 0.16, y + h, x, y + h])
      : pts([x + w * 0.84, y, x + w, y, x + w, y + h, x + w * 0.84, y + h])
  return (
    <>
      <Fill d={rough(pts([x, y, x + w, y, x + w, y + h, x, y + h]), 1.2, seed)} fill={BAR.brick} />
      {tinted}
      <Stroke d={mortar} stroke={BAR.mortar} width={1.8} opacity={0.75} />
      <Fill d={rough(litFace, 1, seed + 99)} fill={BAR.glow} opacity={lit} />
      <Fill d={rough(shadeFace, 1, seed + 98)} fill="#2a1410" opacity={0.45} />
    </>
  )
}

export function Pillar(props: {
  x: number
  y0: number
  y1: number
  w: number
  seed: number
  lit: number
  litSide: 1 | -1
}): ReactNode {
  const { x, y0, y1, w, seed, lit, litSide } = props
  return (
    <>
      <Bricks x={x} y={y0} w={w} h={y1 - y0} seed={seed} lit={lit} litSide={litSide} />
      <Fill
        d={rough(pts([x - 6, y0, x + w + 6, y0, x + w + 6, y0 + 14, x - 6, y0 + 14]), 1, seed + 7)}
        fill="#7e3424"
      />
      <Fill
        d={rough(pts([x - 5, y1 - 16, x + w + 5, y1 - 16, x + w + 5, y1, x - 5, y1]), 1, seed + 8)}
        fill="#6a2c20"
      />
    </>
  )
}
