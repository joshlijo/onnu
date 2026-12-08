import { Fragment, type ReactNode } from "react"
import { at, Band, Fill, path, Stroke } from "../draw/paint"
import { blob, marks, pts, rough, wob } from "../draw/paths"
import { Stars } from "../draw/scenery"
import { Roofs, Windows } from "./city"
import type { CoffeeScene } from "./coffee-band"
import { PairSteam, STEEL, SteelPair } from "./steel"
import { Ledge } from "./window-parts"

// D123 filter coffee, 9 pm to 5 am: a terrace wall over the city lights, a plane crossing
// slowly, the bulb swaying (coffee.js kNight).

const WINDOW_LIGHT = "#ffcf6b"
const RED_LIGHT = "#ff5a4a"
const MOON = "#f6efd0"
// Each tower's left edge and height.
export type Tower = readonly [number, number]
const TOWERS: readonly Tower[] = [
  [980, 210],
  [1100, 260],
  [1240, 180],
  [1380, 240],
  [880, 280],
]

function Towers({ towers }: { towers: readonly Tower[] }): ReactNode {
  return towers.map(([x, h], i) => {
    const lit: ReactNode[] = []
    for (let k = 0; k < Math.floor(h / 26); k++) {
      for (let j = 0; j < 3; j++) {
        if ((k + j + i) % 3) {
          lit.push(
            <rect
              key={`${String(k)}-${String(j)}`}
              x={x + 8 + j * 17}
              y={530 - h + k * 24}
              width="9"
              height="8"
              fill="#ffd98a"
              opacity=".75"
            />
          )
        }
      }
    }
    return (
      <Fragment key={x}>
        <Fill
          d={rough(pts([x, 520, x + 60, 520, x + 60, 520 - h, x, 520 - h]), 1.2, 66 + i)}
          fill="#18204a"
        />
        {lit}
        <circle
          className="place-blink"
          data-mover="tower-light"
          style={{ animationDelay: path`-${i * 0.3}s` }}
          cx={x + 30}
          cy={520 - h - 8}
          r="4"
          fill={RED_LIGHT}
        />
      </Fragment>
    )
  })
}

/** The night sky and the lit city under it; the phone moves the moon and the towers. */
export function NightCity({ moon, towers }: { moon: Tower; towers: readonly Tower[] }): ReactNode {
  return (
    <>
      <rect width="1600" height="900" fill="#121838" />
      <Band
        points={pts([0, 300, 1600, 290, 1600, 640, 0, 640])}
        fill="#1a2350"
        seed={2}
        jitter={8}
      />
      <Band points={pts([0, 430, 1600, 420, 1600, 640, 0, 640])} fill="#26305e" seed={3} />
      <Stars count={80} x={0} y={0} w={1600} h={380} seed={8} fill="#fff7d6" rMax={2.2} />
      <Fill d={blob(moon[0], moon[1], 90, 90, 3, 61, 20)} fill={MOON} opacity={0.1} />
      <Fill d={blob(moon[0], moon[1], 40, 40, 0.8, 62, 20)} fill={MOON} />
      <Fill d={blob(moon[0] + 12, moon[1] - 8, 9, 8, 1, 63)} fill="#e6dcb4" />
      <Roofs y={470} seed={64} colour="#202a58" tank="#1a224a" h0={20} h1={90} />
      <Windows y0={400} y1={500} seed={65} count={140} colour={WINDOW_LIGHT} opacity={0.8} />
      <Towers towers={towers} />
      <Roofs y={560} seed={75} colour="#141a3c" tank="#10142e" h0={40} h1={150} palm="#141e2a" />
      <Windows y0={430} y1={580} seed={76} count={90} colour={WINDOW_LIGHT} />
      <Fill d={wob(pts([0, 560, 1600, 552, 1600, 640, 0, 640]), 4, 77)} fill="#101430" />
      <Stroke
        d={marks(0, 570, 1600, 60, 70, 78, 40, 0, 0.02)}
        stroke={WINDOW_LIGHT}
        width={3}
        opacity={0.5}
      />
    </>
  )
}

function art(): ReactNode {
  return (
    <>
      <NightCity moon={[1300, 150]} towers={TOWERS} />
      <Ledge top="#5a4a5a" face="#3e3448" wall="#1a1834" lit="#f0b866" litOpacity={0.45} />
      <Fill d={wob(pts([1310, 636, 1324, 590, 1380, 590, 1394, 636]), 1.5, 80)} fill="#3a2a30" />
      <Fill d={blob(1352, 566, 46, 34, 4, 81)} fill="#1e3a30" />
      <SteelPair c={STEEL.night} />
    </>
  )
}

export function Bulb(): ReactNode {
  return (
    <g className="place-sway" data-mover="bulb" style={{ transformOrigin: "380px 0px" }}>
      <Fill d={blob(380, 150, 130, 130, 6, 74)} fill={WINDOW_LIGHT} opacity={0.1} />
      <Fill d={blob(380, 150, 62, 62, 4, 73)} fill={WINDOW_LIGHT} opacity={0.22} />
      <path d="M380 0V100" stroke="#0e0c20" strokeWidth="3" />
      <Fill d={rough(pts([372, 98, 388, 98, 389, 122, 371, 122]), 0.6, 75)} fill="#2a2430" />
      <Stroke d="M371 106h18M371 114h18" stroke="#4a4250" width={1.6} />
      <Fill
        d={wob(
          pts([371, 122, 389, 122, 398, 140, 396, 160, 380, 172, 364, 160, 362, 140]),
          0.8,
          72
        )}
        fill="#ffe9a8"
      />
      <Fill d={blob(380, 148, 7, 9, 0.4, 76)} fill="#fffbe8" />
    </g>
  )
}

/** The aircraft crossing slowly; `y` is where it starts. */
export function Plane({ y = 200 }: { y?: number }): ReactNode {
  return (
    <g className="coffee-fly" data-mover="plane">
      <g transform={at(-200, y)}>
        <Stroke d="M0 0h22" stroke="#cfd4e8" width={3} />
        <circle className="place-blink" cx="24" cy="0" r="3.4" fill={RED_LIGHT} />
        <circle
          className="place-blink"
          style={{ animationDelay: "-.5s" }}
          cx="-2"
          cy="0"
          r="2.6"
          fill="#ffffff"
        />
      </g>
    </g>
  )
}

function movers(): ReactNode {
  return (
    <>
      <Bulb />
      <Plane />
      <PairSteam colour="#ffe9c4" />
    </>
  )
}

export const NIGHT: CoffeeScene = {
  edge: 2,
  grain: 0.28,
  art,
  movers,
}
