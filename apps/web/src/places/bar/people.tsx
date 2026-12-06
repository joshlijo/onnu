import { Fragment, type ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, f, pts, rough, wob } from "../draw/paths"
import { SKINS } from "./palette"

// bar-parts.js: people standing and seated, and the black folding iron chairs.

export const HAIR = "#1e1614"
export const BEER = "#e0a030"
export const FROTH = "#fff4dc"

export type Person = {
  shirt: string
  seed: number
  skin?: string
  legs?: string
  back?: boolean
  long?: boolean
  left?: boolean
}

export const skinOf = (o: Person): string => o.skin ?? SKINS[o.seed % SKINS.length] ?? SKINS[0]
export const place = (x: number, y: number, s: number): string =>
  path`translate(${f(x)},${f(y)}) scale(${s})`

/** Four drinks on the waiter's tray: the drink's colour and its top. */
export type Tray = { drink: string; top: string }

/** A standing person; with a tray, the waiter carrying four drinks. */
export function Stand(props: Person & { x: number; y: number; s: number; tray?: Tray }): ReactNode {
  const { x, y, s, tray, ...o } = props
  const sd = o.seed
  return (
    <g transform={place(x, y, s)}>
      <Fill d={wob(pts([-12, 0, -8, -58, 8, -58, 12, 0]), 1, sd)} fill={o.legs ?? "#2e2a34"} />
      <Stroke d="M0 -50V-2" stroke={o.legs === undefined ? "#1a1820" : "#00000033"} width={1.4} />
      <Fill
        d={wob(pts([-17, -54, -19, -84, -14, -102, 14, -102, 19, -84, 17, -54]), 1.2, sd + 1)}
        fill={o.shirt}
      />
      <Fill d={blob(0, -115, 10, 12, 0.6, sd + 2)} fill={skinOf(o)} />
      <Fill
        d={
          o.back === true
            ? blob(0, -119, 11, 10, 0.6, sd + 3)
            : blob(0, -123, 10.5, 6.5, 0.5, sd + 3)
        }
        fill={HAIR}
      />
      {tray !== undefined ? (
        <>
          <Stroke d="M15 -96L30 -116L28 -130" stroke={o.shirt} width={7} />
          <Fill d={blob(28, -132, 26, 5, 0.6, sd + 4)} fill="#9aa0a6" />
          {[-14, -2, 10, 22].map((dx, i) => (
            <Fragment key={dx}>
              <Fill
                d={rough(
                  pts([28 + dx - 5, -158, 28 + dx + 5, -158, 28 + dx + 4, -136, 28 + dx - 4, -136]),
                  0.4,
                  sd + 10 + i
                )}
                fill={tray.drink}
              />
              <Fill d={blob(28 + dx, -158, 5.5, 2.5, 0.3, sd + 20 + i)} fill={tray.top} />
            </Fragment>
          ))}
        </>
      ) : (
        <Stroke d="M15 -96L20 -70L18 -52" stroke={o.shirt} width={7} />
      )}
      <Stroke d="M-15 -96L-20 -70L-18 -52" stroke={o.shirt} width={7} />
    </g>
  )
}
