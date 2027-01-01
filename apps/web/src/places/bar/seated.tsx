import type { ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, pts, rough, wob } from "../draw/paths"
import { BAR } from "./palette"
import { HAIR, place, skinOf, Stand, type Person } from "./people"
import type { WaiterPlace } from "./room-places"

// bar-parts.js seat and chairBack, bar-seated.js emptyChair, bar-seat.js waiter and bar-four.js
// mopper: the people at the tables, the one who crosses the room and the one who mops it.

/** A seated person, hands down: nobody near us raises a glass (D133). */
export function Seat(props: Person & { x: number; y: number; s: number }): ReactNode {
  const { x, y, s, ...o } = props
  const sd = o.seed
  const sk = skinOf(o)
  const side = o.left === true ? -1 : 1
  const long = o.long === true
  const back = o.back === true
  return (
    <g transform={place(x, y, s)}>
      {long && !back ? (
        <Fill
          d={wob(pts([-13, -56, -12, -74, 0, -78, 12, -74, 13, -56, 15, -32, -15, -32]), 1, sd + 5)}
          fill={HAIR}
        />
      ) : null}
      <Fill
        d={wob(pts([-19, 8, -22, -20, -16, -42, 16, -42, 22, -20, 19, 8]), 1.2, sd)}
        fill={o.shirt}
      />
      <Fill d={rough(pts([-4, -48, 4, -48, 4, -40, -4, -40]), 0.4, sd + 1)} fill={sk} />
      <Fill d={blob(0, -56, 10, 12, 0.6, sd + 2)} fill={sk} />
      {back ? (
        <Fill
          d={
            long
              ? wob(
                  pts([-11, -62, -11, -70, 0, -72, 11, -70, 11, -60, 14, -30, -14, -30]),
                  1,
                  sd + 6
                )
              : blob(0, -60, 11, 10, 0.6, sd + 6)
          }
          fill={HAIR}
        />
      ) : (
        <Fill
          d={
            long
              ? wob(
                  pts([-11, -58, -11, -68, 0, -71, 11, -68, 11, -58, 7, -64, -7, -64]),
                  0.6,
                  sd + 7
                )
              : blob(0, -64, 10.5, 6.5, 0.5, sd + 3)
          }
          fill={HAIR}
        />
      )}
      <Stroke
        d={path`M${16 * side} -36L${22 * side} -12L${12 * side} 2`}
        stroke={o.shirt}
        width={7}
      />
      <Stroke
        d={path`M${-16 * side} -36L${-22 * side} -12L${-12 * side} 2`}
        stroke={o.shirt}
        width={7}
      />
    </g>
  )
}

/** The back of a black folding iron chair, in front of whoever sits on it. */
export function ChairBack({
  x,
  y,
  s,
  seed,
}: {
  x: number
  y: number
  s: number
  seed: number
}): ReactNode {
  return (
    <g transform={place(x, y, s)}>
      <Stroke d="M-15 -30V40M15 -30V40M-15 6L15 40M15 6L-15 40" stroke={BAR.iron} width={2.6} />
      <Fill
        d={wob(pts([-17, -28, 0, -33, 17, -28, 17, -23, 0, -27, -17, -23]), 0.4, seed)}
        fill={BAR.iron}
      />
      <Stroke d="M-15 -17H15M-15 -10H15M-15 -3H15" stroke={BAR.iron} width={2.6} />
    </g>
  )
}

/** The empty iron chair across our table. */
export function EmptyChair({
  x,
  y,
  s,
  seed,
}: {
  x: number
  y: number
  s: number
  seed: number
}): ReactNode {
  return (
    <g transform={path`translate(${x},${y}) scale(${s})`}>
      <Stroke d="M-21 -44V60M21 -44V60" stroke={BAR.iron} width={2.4} />
      <Stroke d="M-23 -44Q0 -49 23 -44" stroke={BAR.iron} width={3.4} />
      <Stroke d="M-21 -32H21M-21 -24H21M-21 -16H21M-21 -8H21" stroke={BAR.iron} width={2} />
      <Fill d={rough(pts([-22, 4, 22, 4, 24, 12, -24, 12]), 0.4, seed + 1)} fill={BAR.iron} />
      <Stroke d="M-20 12L20 60M20 12L-20 60" stroke={BAR.iron} width={2.4} />
    </g>
  )
}

/** The column of the room he is drawn at; his walk carries him from there. */
export const WAITER_X = 1250
const WAITER_DRESS = "#1e1e22"

/** The waiter with the band's drinks on his tray. */
export function WaiterFigure({ y, s, seed, tray }: WaiterPlace): ReactNode {
  return (
    <Stand
      x={WAITER_X}
      y={y}
      s={s}
      shirt={WAITER_DRESS}
      seed={seed}
      legs={WAITER_DRESS}
      tray={tray}
    />
  )
}

/** D123 the wide bar's mover: the waiter crossing the room. */
export function Waiter(props: WaiterPlace): ReactNode {
  return (
    <g className="bar-walk" data-mover="waiter">
      <g className="bar-bob">
        <WaiterFigure {...props} />
      </g>
    </g>
  )
}

/** bar-four.js mopper: someone mopping the floor at opening time. */
export function Mopper({
  x,
  y,
  s,
  seed,
}: {
  x: number
  y: number
  s: number
  seed: number
}): ReactNode {
  return (
    <>
      <Stand x={x} y={y} s={s} shirt="#5a7a9a" seed={seed} legs="#3a3a44" />
      <Stroke
        d={path`M${x + 16 * s} ${y - 90 * s}L${x + 44 * s} ${y}`}
        stroke="#8a6a4a"
        width={3 * s}
      />
      <Fill d={blob(x + 48 * s, y + 2 * s, 16 * s, 5 * s, 1, seed + 1)} fill="#d8d4cc" />
    </>
  )
}
