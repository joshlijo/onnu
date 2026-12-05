import { Fragment, type ReactNode } from "react"
import { Fill, path, Stroke } from "../draw/paint"
import { blob, marks, pts, rough, wob } from "../draw/paths"

// The darshini counter at 7 am (coffee-day.js): steel counter, stacked tumblers, brass boiler.

/** A steel counter: bright top edge, brushed front. */
export function SteelCounter({ y, lit }: { y: number; lit: string }): ReactNode {
  return (
    <>
      <Fill
        d={rough(pts([0, y + 16, 1600, y + 10, 1600, y + 130, 0, y + 136]), 2, 301)}
        fill="#a2a9ae"
      />
      <Stroke
        d={marks(0, y + 24, 1600, 100, 90, 302, 90, Math.PI / 2, 0.02)}
        stroke="#c4cacd"
        width={3}
        opacity={0.6}
      />
      <Fill
        d={rough(pts([0, y - 6, 1600, y - 12, 1600, y + 18, 0, y + 24]), 1.5, 303)}
        fill="#dde2e4"
      />
      <Stroke d={path`M0 ${y - 4}L1600 ${y - 10}`} stroke="#ffffff" width={4} opacity={0.8} />
      <Fill
        d={rough(pts([120, y - 4, 900, y - 10, 1000, y + 16, 180, y + 22]), 2, 304)}
        fill={lit}
        opacity={0.5}
      />
      <rect y={y + 130} width="1600" height={900 - y - 130} fill="#5e5654" />
    </>
  )
}

const STACK_ROWS = [4, 3, 2, 1] as const

/** Upside-down tumblers stacked in a pyramid, ready for the next customers. */
export function TumblerStack({ x, y, seed }: { x: number; y: number; seed: number }): ReactNode {
  return STACK_ROWS.map((n, k) =>
    Array.from({ length: n }, (_, i) => {
      const cx = x + (i - (n - 1) / 2) * 40
      const cy = y - k * 36
      const s = seed + k * 9 + i
      return (
        <Fragment key={`${String(k)}-${String(i)}`}>
          <Fill
            d={wob(pts([cx - 18, cy, cx - 15, cy - 34, cx + 15, cy - 34, cx + 18, cy]), 0.6, s)}
            fill="#b9c0c4"
          />
          <Fill
            d={wob(
              pts([cx - 16, cy - 2, cx - 13, cy - 32, cx - 6, cy - 32, cx - 8, cy - 2]),
              0.4,
              s + 50
            )}
            fill="#eef2f2"
          />
          <Stroke d={path`M${cx - 18} ${cy}H${cx + 18}`} stroke="#7d878c" width={2.4} />
        </Fragment>
      )
    })
  )
}

/** The big brass coffee boiler with its tap. */
export function Boiler({ x, y, seed }: { x: number; y: number; seed: number }): ReactNode {
  return (
    <>
      <Fill
        d={wob(
          pts([
            x - 58,
            y,
            x - 64,
            y - 60,
            x - 56,
            y - 150,
            x + 56,
            y - 150,
            x + 64,
            y - 60,
            x + 58,
            y,
          ]),
          1.4,
          seed
        )}
        fill="#c8902e"
      />
      <Fill
        d={wob(
          pts([
            x - 50,
            y - 6,
            x - 56,
            y - 60,
            x - 48,
            y - 144,
            x - 24,
            y - 144,
            x - 28,
            y - 60,
            x - 24,
            y - 6,
          ]),
          1,
          seed + 1
        )}
        fill="#f0c868"
        opacity={0.85}
      />
      <Fill
        d={wob(
          pts([
            x + 26,
            y - 6,
            x + 30,
            y - 60,
            x + 26,
            y - 144,
            x + 48,
            y - 144,
            x + 56,
            y - 60,
            x + 50,
            y - 6,
          ]),
          1,
          seed + 2
        )}
        fill="#9a6a20"
        opacity={0.8}
      />
      <Fill d={blob(x, y - 152, 60, 10, 1, seed + 3)} fill="#e0b048" />
      <Fill
        d={wob(pts([x - 30, y - 158, x, y - 186, x + 30, y - 158]), 1, seed + 4)}
        fill="#d8a040"
      />
      <Fill d={blob(x, y - 190, 8, 6, 0.5, seed + 5)} fill="#7a5a2a" />
      <Stroke d={path`M${x - 64} ${y - 40}h-18v12`} stroke="#9a6a20" width={8} />
      <Fill d={blob(x - 82, y - 24, 5, 4, 0.4, seed + 6)} fill="#7a5a2a" />
      <Stroke d={path`M${x - 60} ${y - 100}H${x + 60}`} stroke="#9a6a20" width={3} opacity={0.6} />
    </>
  )
}

/** A bunch of bananas hanging from the awning. */
export function Bananas({ x, y, seed }: { x: number; y: number; seed: number }): ReactNode {
  const fruit: ReactNode[] = []
  for (let k = 0; k < 5; k++) {
    for (let i = -2; i <= 2; i++) {
      const by = y + 18 + k * 24
      const bx = x + i * 9
      fruit.push(
        <Fragment key={`${String(k)}${String(i)}`}>
          <Fill
            d={path`M${bx} ${by}q${i * 7 - 4} 6 ${i * 12 - 2} 26q3 2 6 0q${-i * 3 + 2} -14 ${-i * 8 + 4} -26z`}
            fill={k < 1 ? "#b8c850" : "#f2cc3a"}
          />
          <Fill
            d={blob(bx + i * 12 - 1, by + 26, 2.4, 2.4, 0.2, seed + k * 5 + i + 2)}
            fill="#5a4a2a"
          />
        </Fragment>
      )
    }
  }
  return (
    <>
      <Stroke d={path`M${x} 0V${y}`} stroke="#5a4a30" width={4} />
      <Stroke d={path`M${x} ${y}v130`} stroke="#6a7a3a" width={9} />
      {fruit}
    </>
  )
}
