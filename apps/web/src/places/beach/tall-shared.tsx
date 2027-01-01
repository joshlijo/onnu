import type { ReactNode } from "react"
import { at, Band, Fill, Stroke, path } from "../draw/paint"
import { pts, rough } from "../draw/paths"
import { Curtain } from "../filter-coffee/window-parts"
import { STRIP_BASE, TALL_HEIGHT, TALL_WIDTH } from "../filter-coffee/tall-shared"
import { Coconuts } from "./coconuts"
import { WaveLine } from "./parts"

// A35 D139: the phone's coconuts stand in the free strip under the piles, the ledge at STRIP_BASE
// of the 390 x 844 scene (beach-tall-four.js). Same parts as the wide scenes, laid out again.

export { STRIP_BASE, TALL_EDGE, TALL_GRAIN } from "../filter-coffee/tall-shared"
export const HORIZON = 250
const COCONUT_SCALE = 0.78
const COCONUT_X = 170
const PAIR_CENTRE = 332.5
const WIDE_COCONUT_BASE = 646
const CURTAIN_SCALE = 0.25
const WIDE_CURTAIN_WIDTH = 1596
const POST_WIDTH = 14
const POST_X = [6, 384] as const

/** The two coconuts and their straws, centred at COCONUT_X, standing on the ledge. */
export function HeroCoconuts({ dim }: { dim: number }): ReactNode {
  const x = COCONUT_X - PAIR_CENTRE * COCONUT_SCALE
  const y = STRIP_BASE - 4 - WIDE_COCONUT_BASE * COCONUT_SCALE
  return (
    <g transform={at(x, y, COCONUT_SCALE)}>
      <Coconuts dim={dim} />
    </g>
  )
}

/** Bands of colour, each as [colour, y it reaches to] or, for the sea, [colour, y it starts at]. */
type Bands = readonly (readonly [string, number])[]

export function TallSky({ bands }: { bands: Bands }): ReactNode {
  return bands.map(([fill, to], i) => {
    const from = i === 0 ? 0 : (bands[i - 1]?.[1] ?? 0)
    return (
      <Band
        key={fill}
        points={pts([-20, from - 6, 410, from - 10, 410, to, -20, to + 6])}
        fill={fill}
        seed={400 + i}
        jitter={5}
      />
    )
  })
}

export function TallWater({ bands }: { bands: Bands }): ReactNode {
  return bands.map(([fill, from], i) => (
    <Band
      key={fill}
      points={pts([
        -20,
        from,
        200,
        from - 5,
        410,
        from + 2,
        410,
        STRIP_BASE + 10,
        -20,
        STRIP_BASE + 10,
      ])}
      fill={fill}
      seed={420 + i}
      jitter={4}
    />
  ))
}

/** The sky, what hangs in it, the sea, and what lies on it. */
export function TallSea(props: {
  sky: Bands
  sea: Bands
  between: ReactNode
  over: ReactNode
}): ReactNode {
  const { sky, sea, between, over } = props
  return (
    <>
      <TallSky bands={sky} />
      {between}
      <TallWater bands={sea} />
      {over}
    </>
  )
}

/** The window posts at both edges, the left one lit in dashes. */
export function Posts({ wood, highlight }: { wood: string; highlight: string }): ReactNode {
  return (
    <>
      {POST_X.map((x) => (
        <Stroke key={x} d={path`M${x} 0V${STRIP_BASE}`} stroke={wood} width={POST_WIDTH} />
      ))}
      <Stroke d={path`M6 0V${STRIP_BASE}`} stroke={highlight} width={4} dash="60 30" />
    </>
  )
}

/** The ledge, the wall under it down to the screen's foot, and the light lying along the ledge. */
export function TallLedge(props: {
  top: string
  face: string
  wall: string
  lit: string
  litOpacity: number
}): ReactNode {
  const { top, face, wall, lit, litOpacity } = props
  const b = STRIP_BASE
  return (
    <>
      <rect y={b + 20} width={TALL_WIDTH} height={TALL_HEIGHT - b} fill={wall} />
      <Fill d={rough(pts([0, b + 2, 390, b - 3, 390, b + 22, 0, b + 26]), 2, 12)} fill={face} />
      <Fill d={rough(pts([0, b - 4, 390, b - 8, 390, b + 8, 0, b + 10]), 2, 13)} fill={top} />
      <Fill
        d={rough(pts([20, b - 4, 300, b - 6, 330, b + 6, 40, b + 8]), 2, 50)}
        fill={lit}
        opacity={litOpacity}
      />
    </>
  )
}

/** The wide scene's live curtain squeezed to the phone's right edge. */
export function TallCurtain(props: {
  fill: string
  pleat: string
  back: string
  top: string
  seed: number
}): ReactNode {
  return (
    <g
      transform={at(
        TALL_WIDTH - WIDE_CURTAIN_WIDTH * CURTAIN_SCALE,
        STRIP_BASE - 640,
        CURTAIN_SCALE,
        1
      )}
    >
      <Curtain {...props} />
    </g>
  )
}

/** The wave line along the shore, a little above the ledge. */
export function TallWave({ colour }: { colour: string }): ReactNode {
  const y = STRIP_BASE - 22
  return (
    <WaveLine
      d={`M-40 ${String(y)}q20 -7 40 0${"t40 0".repeat(12)}`}
      colour={colour}
      width={3}
      opacity={0.8}
    />
  )
}
