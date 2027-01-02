import type { ReactNode } from "react"
import { useGradientId } from "./gradient-id"
import { f } from "./paths"

// How strong the light is at each step from its middle to its edge.
const FADE = [
  [0, 1],
  [0.3, 0.72],
  [0.6, 0.28],
  [0.82, 0.07],
  [1, 0],
] as const

// A fade looks smaller and weaker than the even patch it replaced, so it is wider, and a faint one
// is stronger. With these a scene keeps the numbers of its approved page.
const SPREAD = 1.35
const FAINT = 0.4
const FAINT_GAIN = 2
const FAINT_LIMIT = 0.6

type Props = { x: number; y: number; rx: number; ry: number; fill: string; opacity: number }

/** D303: the soft light round a sun, moon, lamp or flame. It has no edge. */
export function Glow({ x, y, rx, ry, fill, opacity }: Props): ReactNode {
  const id = useGradientId()
  const strength = opacity < FAINT ? Math.min(FAINT_LIMIT, opacity * FAINT_GAIN) : opacity
  return (
    <g data-part="glow">
      <radialGradient id={id}>
        {FADE.map(([at, light]) => (
          <stop key={at} offset={at} stopColor={fill} stopOpacity={light} />
        ))}
      </radialGradient>
      <ellipse
        cx={f(x)}
        cy={f(y)}
        rx={f(rx * SPREAD)}
        ry={f(ry * SPREAD)}
        fill={`url(#${id})`}
        opacity={strength}
      />
    </g>
  )
}
