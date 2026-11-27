import type { ReactNode } from "react"
import { encode } from "uqr"

const INK = "#3a2d57"
const PAPER = "#ffffff"
// The QR spec asks for 4 light modules around the code so a camera can find its edges.
const QUIET_ZONE = 4

// D78: uqr's module grid drawn as flat ink squares (D18). React builds every element, so no
// HTML string is ever injected.
export function QrCode({ text, size }: { text: string; size: number }): ReactNode {
  const { data } = encode(text, { border: 0 })
  const span = data.length + 2 * QUIET_ZONE
  return (
    <svg
      viewBox={`0 0 ${String(span)} ${String(span)}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label="QR code"
      data-testid="qr-code"
    >
      <rect width={span} height={span} fill={PAPER} />
      {data.flatMap((row, y) =>
        row.map((dark, x) =>
          dark ? (
            <rect
              key={`${String(x)}-${String(y)}`}
              className="qr-module"
              x={x + QUIET_ZONE}
              y={y + QUIET_ZONE}
              width="1"
              height="1"
              fill={INK}
            />
          ) : null
        )
      )}
    </svg>
  )
}
