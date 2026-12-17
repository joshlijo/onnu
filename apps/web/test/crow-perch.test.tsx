import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { CROW_FEET_Y } from "../src/places/filter-coffee/city"
import { MorningStreet } from "../src/places/filter-coffee/morning-street"

// The morning street's crows stand on the lower wire: their feet end on its curve.

const WIRE_INK = "#2a2a30"
const SAMPLES = 4000
const FEET_TOLERANCE = 0.05

type Quad = { x0: number; y0: number; cx: number; cy: number; x1: number; y1: number }

/** Reads `M x y Q cx cy x1 y1 Q ...` back into its quadratic segments. */
function segmentsOf(d: string): Quad[] {
  const numbers = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
  const [startX = 0, startY = 0, ...rest] = numbers
  const segments: Quad[] = []
  let x0 = startX
  let y0 = startY
  for (let i = 0; i + 3 < rest.length; i += 4) {
    const [cx = 0, cy = 0, x1 = 0, y1 = 0] = rest.slice(i, i + 4)
    segments.push({ x0, y0, cx, cy, x1, y1 })
    x0 = x1
    y0 = y1
  }
  return segments
}

/** The curve's y at `x`, found by walking the Bezier and interpolating between samples. */
function curveY(segments: readonly Quad[], x: number): number {
  let previous: { x: number; y: number } | undefined
  for (const s of segments) {
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES
      const u = 1 - t
      const here = {
        x: u * u * s.x0 + 2 * u * t * s.cx + t * t * s.x1,
        y: u * u * s.y0 + 2 * u * t * s.cy + t * t * s.y1,
      }
      if (previous && previous.x <= x && x <= here.x && here.x > previous.x) {
        return previous.y + ((x - previous.x) / (here.x - previous.x)) * (here.y - previous.y)
      }
      previous = here
    }
  }
  throw new Error(`the wire does not reach x=${String(x)}`)
}

function lowerWire(container: HTMLElement): Quad[] {
  const wires = Array.from(container.querySelectorAll(`path[stroke="${WIRE_INK}"]`))
  const lower = wires[1]
  if (!lower) throw new Error("the lower wire is not drawn")
  return segmentsOf(lower.getAttribute("d") ?? "")
}

function crowsOf(container: HTMLElement): { x: number; y: number; scale: number }[] {
  return Array.from(container.querySelectorAll('[data-part="crow"]')).map((crow) => {
    const found = /translate\(([-\d.]+),([-\d.]+)\) scale\(([\d.]+)\)/.exec(
      crow.getAttribute("transform") ?? ""
    )
    return { x: Number(found?.[1]), y: Number(found?.[2]), scale: Number(found?.[3]) }
  })
}

describe("A62 the morning street's crows", () => {
  it.each([
    ["wide", false, 3],
    ["tall", true, 2],
  ])("%s: every crow's feet end on the lower wire", (_name, tall, count) => {
    const { container } = render(
      <svg>
        <MorningStreet tall={tall} />
      </svg>
    )
    const wire = lowerWire(container)
    const crows = crowsOf(container)
    expect(crows).toHaveLength(count)
    for (const crow of crows) {
      const feet = crow.y + CROW_FEET_Y * crow.scale
      expect(Math.abs(feet - curveY(wire, crow.x)), `crow at x=${String(crow.x)}`).toBeLessThan(
        FEET_TOLERANCE
      )
    }
  })
})
