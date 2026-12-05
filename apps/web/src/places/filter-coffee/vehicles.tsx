import { Fragment, type ReactNode } from "react"
import { at, Fill, path, Stroke, type MoverStyle } from "../draw/paint"
import { blob, f, rough, wob, pts } from "../draw/paths"

// Bangalore street life from traffic.js: autos, a city bus, a bike. No signs or text.

const SHADOW = "#000"
const HEADLIGHT = "#fff2b8"
const GLASS = "#bfe0ea"

function Wheel({ x, y, r, seed }: { x: number; y: number; r: number; seed: number }): ReactNode {
  return (
    <>
      <Fill d={blob(x, y, r, r, r * 0.06, seed, 12)} fill="#26222a" />
      <Fill d={blob(x, y, r * 0.45, r * 0.45, r * 0.04, seed + 1, 10)} fill="#9a969c" />
    </>
  )
}

/** An auto rickshaw facing right, origin on the road under its middle. */
export function AutoRick({ seed }: { seed: number }): ReactNode {
  return (
    <>
      <Fill d={blob(0, 2, 60, 6, 1, seed)} fill={SHADOW} opacity={0.22} />
      <Fill
        d={wob(pts([-52, -14, -54, -46, 22, -46, 40, -40, 52, -24, 54, -14]), 1.2, seed + 1)}
        fill="#3f8a4a"
      />
      <Fill d={wob(pts([-54, -46, 22, -46, 24, -38, -54, -38]), 0.8, seed + 2)} fill="#f2c230" />
      <Fill d={wob(HOOD, 1.2, seed + 3)} fill="#2a2a2e" />
      <Fill
        d={wob(pts([22, -84, 32, -88, 46, -50, 36, -46]), 1, seed + 4)}
        fill={GLASS}
        opacity={0.8}
      />
      <Stroke d="M34 -46L50 -24" stroke="#2a2a2e" width={3} />
      <Fill d={blob(52, -30, 5, 4, 0.4, seed + 5)} fill={HEADLIGHT} />
      <Fill
        d={wob(pts([-40, -46, -8, -46, -10, -64, -38, -64]), 0.8, seed + 6)}
        fill="#5a3a2a"
        opacity={0.8}
      />
      <Wheel x={-38} y={-12} r={12} seed={seed + 7} />
      <Wheel x={42} y={-12} r={12} seed={seed + 8} />
    </>
  )
}

const HOOD = pts([
  -56, -44, -56, -80, -44, -96, 10, -98, 30, -92, 34, -46, 22, -46, 20, -84, -40, -86, -46, -44,
])

/** A city bus facing right, passengers at the windows. */
export function CityBus({
  seed,
  colour = "#3a6ea8",
}: {
  seed: number
  colour?: string
}): ReactNode {
  const windows = Array.from({ length: 7 }, (_, i) => (
    <Fragment key={i}>
      <Fill
        d={rough(
          pts([-168 + i * 46, -122, -130 + i * 46, -122, -130 + i * 46, -72, -168 + i * 46, -72]),
          1,
          seed + 3 + i
        )}
        fill="#2e3a4a"
        opacity={0.85}
      />
      <Fill d={blob(-156 + i * 46, -106, 5, 6, 0.5, seed + 20 + i)} fill="#d8a070" />
    </Fragment>
  ))
  return (
    <>
      <Fill d={blob(0, 2, 190, 8, 2, seed)} fill={SHADOW} opacity={0.22} />
      <Fill
        d={rough(pts([-180, -18, -182, -132, 170, -132, 184, -96, 184, -18]), 1.6, seed + 1)}
        fill={colour}
      />
      <Fill
        d={rough(pts([-180, -60, 184, -60, 184, -46, -180, -46]), 1, seed + 2)}
        fill="#f2ead6"
      />
      {windows}
      <Fill
        d={rough(pts([158, -122, 180, -100, 180, -72, 158, -72]), 1, seed + 12)}
        fill={GLASS}
        opacity={0.85}
      />
      <Fill d={blob(178, -36, 5, 4, 0.5, seed + 13)} fill={HEADLIGHT} />
      <Wheel x={-120} y={-14} r={18} seed={seed + 14} />
      <Wheel x={120} y={-14} r={18} seed={seed + 15} />
    </>
  )
}

/** A bike and its rider, facing right. */
export function Bike({
  seed,
  shirt,
  helmet = "#2a2a2e",
}: {
  seed: number
  shirt: string
  helmet?: string
}): ReactNode {
  return (
    <>
      <Fill d={blob(0, 2, 34, 4, 1, seed)} fill={SHADOW} opacity={0.2} />
      <Wheel x={-26} y={-12} r={12} seed={seed + 1} />
      <Wheel x={28} y={-12} r={12} seed={seed + 2} />
      <Stroke d="M-26 -12L-6 -30H18L28 -12M18 -30l6 -16" stroke="#3a3a40" width={5} />
      <Fill d={wob(pts([-16, -34, 8, -34, 4, -64, -12, -64]), 1, seed + 3)} fill={shirt} />
      <Fill d={blob(-2, -74, 10, 10, 0.6, seed + 4)} fill={helmet} />
      <Stroke d="M2 -52L22 -46" stroke="#8a5a3c" width={4} />
    </>
  )
}

const OFF_LEFT = -500
const OFF_RIGHT = 2100

/**
 * A vehicle drawn at x0 that drives across and loops: dir 1 goes right, -1 goes left. The delay
 * puts it at x0 at time zero, so a still frame (reduce motion) shows it where it was drawn.
 */
export function Drive(props: {
  name: string
  x0: number
  y: number
  scale: number
  dir: 1 | -1
  duration: number
  children: ReactNode
}): ReactNode {
  const { name, x0, y, scale, dir, duration, children } = props
  const from = dir > 0 ? OFF_LEFT - x0 : OFF_RIGHT - x0
  const to = dir > 0 ? OFF_RIGHT - x0 : OFF_LEFT - x0
  const delay = (-from / (to - from)) * duration
  const style: MoverStyle = {
    "--a": path`${f(from)}px`,
    "--b": path`${f(to)}px`,
    animationDuration: path`${duration}s`,
    animationDelay: path`-${f(delay)}s`,
  }
  return (
    <g className="coffee-drive" data-mover={name} style={style}>
      <g transform={at(x0, y, dir > 0 ? scale : -scale, scale)}>{children}</g>
    </g>
  )
}
