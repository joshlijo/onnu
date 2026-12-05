// D127: the mockups' drawing helpers (docs/mockups/places/common.js), ported with the same
// maths and the same one-decimal rounding, so a ported scene draws exactly the approved shapes.

export type Point = readonly [number, number]

const ORIGIN: Point = [0, 0]
const FULL_TURN = Math.PI * 2

/** Points from a flat list `[x, y, x, y, ...]`, which keeps a scene's shape data compact. */
export function pts(flat: readonly number[]): Point[] {
  const points: Point[] = []
  for (let i = 0; i + 1 < flat.length; i += 2) points.push([flat[i] ?? 0, flat[i + 1] ?? 0])
  return points
}

/** Rounds to one decimal place, as every mockup path does. */
export const f = (n: number): number => Math.round(n * 10) / 10

/** One path command: its letter, then its numbers separated by spaces ("C1 2 3 4 5 6"). */
export const cmd = (letter: string, ...numbers: readonly number[]): string =>
  letter + numbers.map(String).join(" ")

/** A seeded mulberry32: the same seed gives the same numbers on every device. */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A Catmull-Rom curve through the points, as cubic Beziers. */
export function smooth(points: readonly Point[], closed: boolean): string {
  const n = points.length
  const at = (i: number): Point =>
    (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]) ?? ORIGIN
  const first = at(0)
  let d = cmd("M", f(first[0]), f(first[1]))
  const last = closed ? n : n - 1
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1)
    const p1 = at(i)
    const p2 = at(i + 1)
    const p3 = at(i + 2)
    d += cmd(
      "C",
      f(p1[0] + (p2[0] - p0[0]) / 6),
      f(p1[1] + (p2[1] - p0[1]) / 6),
      f(p2[0] - (p3[0] - p1[0]) / 6),
      f(p2[1] - (p3[1] - p1[1]) / 6),
      f(p2[0]),
      f(p2[1])
    )
  }
  return d + (closed ? "Z" : "")
}

/** A hand-made curve: each point nudged by up to `jitter`, then smoothed. */
export function wob(points: readonly Point[], jitter: number, seed: number, closed = true): string {
  const next = rng(seed)
  return smooth(
    points.map((p): Point => [
      p[0] + (next() - 0.5) * 2 * jitter,
      p[1] + (next() - 0.5) * 2 * jitter,
    ]),
    closed
  )
}

/** A hand-cut straight-edged shape: each side split about every `step` units and nudged. */
export function rough(
  points: readonly Point[],
  jitter: number,
  seed: number,
  closed = true,
  step = 40
): string {
  const next = rng(seed)
  const out: Point[] = []
  const n = points.length
  const sides = closed ? n : n - 1
  for (let i = 0; i < sides; i++) {
    const a = points[i] ?? ORIGIN
    const b = points[(i + 1) % n] ?? ORIGIN
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    const pieces = Math.max(1, Math.round(length / step))
    for (let s = 0; s < pieces; s++) {
      const t = s / pieces
      out.push([
        a[0] + (b[0] - a[0]) * t + (next() - 0.5) * 2 * jitter,
        a[1] + (b[1] - a[1]) * t + (next() - 0.5) * 2 * jitter,
      ])
    }
  }
  if (!closed) out.push(points[n - 1] ?? ORIGIN)
  return "M" + out.map((p) => cmd("", f(p[0]), f(p[1]))).join("L") + (closed ? "Z" : "")
}

/** A wobbly ellipse. */
export function blob(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  jitter: number,
  seed: number,
  count = 14
): string {
  const points: Point[] = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * FULL_TURN
    points.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry])
  }
  return wob(points, jitter, seed)
}

/** Dry-brush strokes: `count` short lines scattered over a box, all near one angle. */
export function marks(
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  seed: number,
  length: number,
  angle = 0,
  jitter = 0.3
): string {
  const next = rng(seed)
  let d = ""
  for (let i = 0; i < count; i++) {
    const px = x + next() * w
    const py = y + next() * h
    const l = length * (0.5 + next())
    const a = angle + (next() - 0.5) * jitter
    d += cmd("M", f(px), f(py)) + cmd("l", f(Math.cos(a) * l), f(Math.sin(a) * l))
  }
  return d
}

/** A four-point sparkle. Unrounded, as in the mockups. */
export function star4(x: number, y: number, r: number): string {
  const k = 0.28
  return (
    [
      cmd("M", x, y - r),
      cmd("L", x + r * k, y - r * k),
      cmd("L", x + r, y),
      cmd("L", x + r * k, y + r * k),
      cmd("L", x, y + r),
      cmd("L", x - r * k, y + r * k),
      cmd("L", x - r, y),
      cmd("L", x - r * k, y - r * k),
    ].join("") + "Z"
  )
}

/** Points of a ring with `count` bumps of height `amp`, for wob or smooth. */
export function scallop(cx: number, cy: number, r: number, count: number, amp: number): Point[] {
  const points: Point[] = []
  for (let i = 0; i < count * 2; i++) {
    const a = (i / (count * 2)) * FULL_TURN
    const radius = r + (i % 2 ? amp : -amp)
    points.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius])
  }
  return points
}
