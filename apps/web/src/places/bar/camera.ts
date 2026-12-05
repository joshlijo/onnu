import { f, type Point } from "../draw/paths"

// bar-seat.js: the seated view down at our marble table. Uprights stay upright, as in a flat
// painting: a point's height lifts it straight up, scaled by its depth.

export type Projector = (x: number, y: number, z: number) => Point
type Camera = { th: number; E: number; ty: number; F: number; cy: number }

// bar-seated.js CAM: view A.
export const SEATED: Camera = { th: 40, E: 1, ty: 1.15, F: 2100, cy: 560 }
const SCREEN_MIDDLE = 800
const UPRIGHT_STRETCH = 1.15

export function camera(o: Camera): Projector {
  const th = (o.th * Math.PI) / 180
  const ct = Math.cos(th)
  const st = Math.sin(th)
  return (X, Y, Z) => {
    const y = Y + o.ty
    const dz = -o.E
    const d = y * ct - dz * st
    const u = y * st + dz * ct
    return [
      SCREEN_MIDDLE + (o.F * X) / d,
      o.cy - (o.F * u) / d - ((Z * o.F) / d) * ct * UPRIGHT_STRETCH,
    ]
  }
}

/** A flat ring of points on the table at height Z. */
export function ring(pr: Projector, X: number, Y: number, Z: number, r: number, n = 20): Point[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    return pr(X + Math.cos(a) * r, Y + Math.sin(a) * r, Z)
  })
}

type Ellipse = { cx: number; cy: number; rx: number; ry: number }

/** The on-screen ellipse of a ring: centre and radii. */
export function ell(pr: Projector, X: number, Y: number, Z: number, r: number): Ellipse {
  const p = ring(pr, X, Y, Z, r, 16)
  const xs = p.map((q) => q[0])
  const ys = p.map((q) => q[1])
  return {
    cx: (Math.min(...xs) + Math.max(...xs)) / 2,
    cy: (Math.min(...ys) + Math.max(...ys)) / 2,
    rx: (Math.max(...xs) - Math.min(...xs)) / 2,
    ry: (Math.max(...ys) - Math.min(...ys)) / 2,
  }
}

/** Points along part of an ellipse. */
export function arcPts(e: Ellipse, t0: number, t1: number, n = 10): Point[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = t0 + ((t1 - t0) * i) / n
    return [e.cx + Math.cos(t) * e.rx, e.cy + Math.sin(t) * e.ry]
  })
}

/** How many pixels one table unit is at this spot (bar-food.js sc). */
export const scaleAt = (pr: Projector, x: number, y: number, z = 0): number =>
  ell(pr, x, y, z, 0.01).rx * 100

/** A point as "x y", rounded, for a path. */
export const xy = (p: Point): string => `${String(f(p[0]))} ${String(f(p[1]))}`
