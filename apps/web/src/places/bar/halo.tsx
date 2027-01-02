import type { ReactNode } from "react"
import { useGradientId } from "../draw/gradient-id"
import { f } from "../draw/paths"

// D126: the bar's soft lamp glows keep their radial gradients (bar-parts.js halo).

export function Halo(props: {
  x: number
  y: number
  rx: number
  ry: number
  colour: string
  opacity: number
  className?: string
  mover?: string
}): ReactNode {
  const { x, y, rx, ry, colour, opacity, className, mover } = props
  const id = useGradientId()
  return (
    <>
      <radialGradient id={id}>
        <stop offset="0" stopColor={colour} stopOpacity={opacity} />
        <stop offset=".45" stopColor={colour} stopOpacity={opacity * 0.45} />
        <stop offset="1" stopColor={colour} stopOpacity="0" />
      </radialGradient>
      <ellipse
        cx={f(x)}
        cy={f(y)}
        rx={f(rx)}
        ry={f(ry)}
        fill={`url(#${id})`}
        className={className}
        data-mover={mover}
      />
    </>
  )
}
