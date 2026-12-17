// The lower overhead wire as data, so the drawing and the perched crows read one curve. Each
// segment is a quadratic Bezier; every y is an offset from the wire's base y.

type WireSegment = {
  x0: number
  dy0: number
  cx: number
  dcy: number
  x1: number
  dy1: number
}

const LOWER_WIRE: readonly [WireSegment, WireSegment] = [
  { x0: -20, dy0: 18, cx: 500, dcy: 50, x1: 900, dy1: 24 },
  // The old `T` shorthand mirrored the first control point; written out so y can be solved.
  { x0: 900, dy0: 24, cx: 1300, dcy: -2, x1: 1620, dy1: 30 },
]

/** The wire's SVG path, starting at `M` and ending at its right edge. */
export function lowerWirePath(y: number): string {
  const [first, second] = LOWER_WIRE
  const point = (x: number, dy: number): string => `${String(x)} ${String(y + dy)}`
  return (
    `M${point(first.x0, first.dy0)}Q${point(first.cx, first.dcy)} ${point(first.x1, first.dy1)}` +
    `Q${point(second.cx, second.dcy)} ${point(second.x1, second.dy1)}`
  )
}

/** The Bezier parameter in 0..1 at which the segment reaches `x`. */
function parameterAt(segment: WireSegment, x: number): number {
  const a = segment.x0 - 2 * segment.cx + segment.x1
  const b = 2 * (segment.cx - segment.x0)
  const c = segment.x0 - x
  if (Math.abs(a) < Number.EPSILON) return Math.min(1, Math.max(0, -c / b))
  const root = Math.sqrt(Math.max(0, b * b - 4 * a * c))
  const near = (-b + root) / (2 * a)
  const far = (-b - root) / (2 * a)
  const t = near >= 0 && near <= 1 ? near : far
  return Math.min(1, Math.max(0, t))
}

/** The lower wire's height at `x`, for a wire whose base y is `y`. Clamped to the wire's span. */
export function lowerWireY(y: number, x: number): number {
  const [first, second] = LOWER_WIRE
  const segment = x <= first.x1 ? first : second
  const t = parameterAt(segment, x)
  const s = 1 - t
  const dy = s * s * segment.dy0 + 2 * s * t * segment.dcy + t * t * segment.dy1
  return y + dy
}
