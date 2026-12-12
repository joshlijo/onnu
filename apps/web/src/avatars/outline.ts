// D235: avatar edges are cut by hand in the path itself and grain is drawn as strokes, because a
// live SVG filter on every avatar on screen is too slow on a phone.
import { blob, marks, rough, type Point } from "../places/draw/paths"

/** 2 numbers a line, 4 a quadratic, 6 a cubic; all absolute. */
export type Segment = readonly number[]

/** The edge wobble, in box units. */
export const JITTER = 0.6

const SAMPLE_EVERY = 3
// Longer than any gap between samples, so `rough` nudges each one and never splits it again.
const NO_SPLIT = 1000
const OVAL_POINTS = 24
const BOX = 100
// Q39: many short specks, each at any angle.
const GRAIN_STROKES = 700
const GRAIN_LENGTH = 0.4
const ANY_ANGLE = Math.PI * 2
// The disc is the largest shape, so it has more points and less wobble to stay round.
const DISC_POINTS = 48
const DISC_JITTER = 0.25

function lerp(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

// De Casteljau: one control point is a line's end, two a quadratic, three a cubic.
function along(points: readonly Point[], t: number): Point {
  const [first = [0, 0] as const, ...rest] = points
  if (rest.length === 0) return first
  return along(
    rest.map((next, i) => lerp(points[i] ?? first, next, t)),
    t
  )
}

function toPoints(segment: Segment): Point[] {
  const points: Point[] = []
  for (let i = 0; i + 1 < segment.length; i += 2) {
    points.push([segment[i] ?? 0, segment[i + 1] ?? 0])
  }
  return points
}

function samples(start: Point, segments: readonly Segment[]): Point[] {
  const out: Point[] = [start]
  let from = start
  for (const segment of segments) {
    const controls = [from, ...toPoints(segment)]
    // The control polygon is never shorter than the curve, so the samples stay close enough.
    const length = controls.slice(1).reduce((sum, to, i) => {
      const [x, y] = controls[i] ?? to
      return sum + Math.hypot(to[0] - x, to[1] - y)
    }, 0)
    const pieces = Math.max(1, Math.ceil(length / SAMPLE_EVERY))
    for (let s = 1; s <= pieces; s++) out.push(along(controls, s / pieces))
    from = controls[controls.length - 1] ?? from
  }
  return out
}

export function outline(
  start: Point,
  segments: readonly Segment[],
  seed: number,
  closed = true
): string {
  const points = samples(start, segments)
  const end = points[points.length - 1]
  // A closed outline that already returns to its start would otherwise repeat that point.
  if (closed && end && end[0] === start[0] && end[1] === start[1]) points.pop()
  return rough(points, JITTER, seed, closed, NO_SPLIT)
}

export function oval(cx: number, cy: number, rx: number, ry: number, seed: number): string {
  return blob(cx, cy, rx, ry, JITTER, seed, OVAL_POINTS)
}

export function grain(seed: number): string {
  return marks(0, 0, BOX, BOX, GRAIN_STROKES, seed, GRAIN_LENGTH, 0, ANY_ANGLE)
}

export function discPath(seed: number): string {
  return blob(BOX / 2, BOX / 2, BOX / 2, BOX / 2, DISC_JITTER, seed, DISC_POINTS)
}
