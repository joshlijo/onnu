import type { ReactNode } from "react"
import { Fill, Stroke } from "../draw/paint"
import { blob, pts, rough, wob } from "../draw/paths"
import type { Projector } from "./camera"
import { STANDING_SCALE } from "./eye-room"
import { BAR } from "./palette"
import { place, Stand, type Person } from "./people"
import { ChairBack, Seat } from "./seated"
import { FLOOR, ppm, SEAT } from "./views"

// bar-eye-parts.js: the room's people through the eye-level camera, so every seated head sits on
// our eye line. Someone facing us sits on an iron chair: its posts and seat beside the hips, the
// thighs towards us, the shins down to the floor. Nobody floats or stands in front of a chair.

// A seated person's units are about 1.25 cm each.
export const SEATED_SCALE = 0.0125
const LAP = "#4e4a5c"
const SHIN = "#2a2630"
const SHOE = "#1e1614"

function FrontChair({ seed }: { seed: number }): ReactNode {
  return (
    <>
      <Stroke d="M-25 -32V40M25 -32V40" stroke={BAR.iron} width={2.6} />
      <Fill
        d={wob(pts([-27, -31, 0, -36, 27, -31, 27, -26, 0, -30, -27, -26]), 0.4, seed)}
        fill={BAR.iron}
      />
      <Fill
        d={rough(pts([-28, 2, 28, 2, 30, 10, -30, 10]), 0.4, seed + 1, true, 200)}
        fill={BAR.iron}
      />
      <Stroke d="M-25 18L25 40M25 18L-25 40" stroke={BAR.iron} width={2.2} />
    </>
  )
}

function Shins({ seed }: { seed: number }): ReactNode {
  return [-1, 1].map((k, i) => (
    <g key={k}>
      <Fill
        d={rough(
          pts([k * 5, 16, k * 15, 16, k * 14, 40, k * 7, 40]),
          0.5,
          seed + 80 + i,
          true,
          200
        )}
        fill={SHIN}
      />
      <Fill d={blob(k * 11, 42, 7, 3, 0.3, seed + 82 + i)} fill={SHOE} />
    </g>
  ))
}

function Thighs({ seed }: { seed: number }): ReactNode {
  return (
    <>
      <Fill
        d={rough(pts([-21, 2, 21, 2, 22, 14, -22, 14]), 0.6, seed + 84, true, 200)}
        fill={LAP}
      />
      {[-1, 1].map((k, i) => (
        <g key={k}>
          <Fill d={blob(k * 11, 15, 10, 5, 0.4, seed + 86 + i)} fill={LAP} />
          <Stroke
            d={`M${String(k * 3)} 4L${String(k * 2)} 14`}
            stroke={SHIN}
            width={1.6}
            opacity={0.6}
          />
        </g>
      ))}
    </>
  )
}

/** One seated person at (X, Y) in the room, scaled so the head sits on our eye line. */
export function Sitter(
  props: { pr: Projector; X: number; Y: number; onChair?: boolean } & Person
): ReactNode {
  const { pr, X, Y, onChair = false, ...o } = props
  const p = pr(X, Y, SEAT)
  const s = ppm(pr, X, Y) * SEATED_SCALE
  const seat = <Seat x={p[0]} y={p[1]} s={s} {...o} />
  if (!onChair) return seat
  const at = place(p[0], p[1], s)
  return (
    <>
      <g transform={at}>
        <FrontChair seed={o.seed + 70} />
        <Shins seed={o.seed} />
      </g>
      {seat}
      <g transform={at}>
        <Thighs seed={o.seed} />
      </g>
    </>
  )
}

/** The back of an iron chair at (X, Y), in front of whoever sits there with their back to us. */
export function IronChair({
  pr,
  X,
  Y,
  seed,
}: {
  pr: Projector
  X: number
  Y: number
  seed: number
}): ReactNode {
  const p = pr(X, Y, SEAT)
  return <ChairBack x={p[0]} y={p[1]} s={ppm(pr, X, Y) * SEATED_SCALE} seed={seed} />
}

/** Someone standing on the floor at (X, Y). */
export function Stander(props: { pr: Projector; X: number; Y: number } & Person): ReactNode {
  const { pr, X, Y, ...o } = props
  const p = pr(X, Y, FLOOR)
  return <Stand x={p[0]} y={p[1]} s={ppm(pr, X, Y) * STANDING_SCALE} {...o} />
}
