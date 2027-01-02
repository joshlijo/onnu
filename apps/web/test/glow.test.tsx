import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { BANDS as BEACH } from "../src/places/beach/bands"
import { Glow } from "../src/places/draw/glow"
import { TIME_BANDS } from "../src/places/time-band"

// The colours of the old patches, and how strong one could be. The lamplight on the ledge shares its
// colour with the glow on the wall, but it is a drawn shape, and stronger.
const PATCHES = new Map([
  ["#fbd48a", 0.6],
  ["#fbe0a0", 0.6],
  ["#f6efd0", 0.6],
  ["#ffcf6b", 0.3],
  ["#f0b866", 0.2],
])
const SHAPES = ["tall", "wide"] as const

describe("D303 a light fades out softly", () => {
  it("fades to nothing at its edge, with a gradient of its own", () => {
    const { container } = render(
      <svg>
        <Glow x={100} y={50} rx={40} ry={20} fill="#ffcf6b" opacity={0.5} />
        <Glow x={10} y={5} rx={4} ry={2} fill="#ffcf6b" opacity={0.1} />
      </svg>
    )
    const [first, second] = container.querySelectorAll("radialGradient")
    const stops = [...(first?.querySelectorAll("stop") ?? [])]
    expect(stops.at(0)?.getAttribute("stop-opacity")).toBe("1")
    expect(stops.at(-1)?.getAttribute("stop-opacity")).toBe("0")
    expect(first?.id).not.toBe(second?.id)
    const [glow, faint] = container.querySelectorAll("ellipse")
    expect(glow?.getAttribute("fill")).toBe(`url(#${first?.id ?? ""})`)
    // The approved look: a third wider than the old patch, and a faint one twice as strong.
    expect(Number(glow?.getAttribute("rx"))).toBeCloseTo(54)
    expect(glow?.getAttribute("opacity")).toBe("0.5")
    expect(faint?.getAttribute("opacity")).toBe("0.2")
  })

  for (const band of TIME_BANDS) {
    for (const shape of SHAPES) {
      it(`the beach has one in its ${band}, ${shape}, and no hard-edged patch`, () => {
        const Art = BEACH[band]
        const { container } = render(<Art shape={shape} />)
        expect(container.querySelectorAll("[data-part='glow']").length).toBeGreaterThan(0)
        const patches = [...container.querySelectorAll("path")].filter((path) => {
          const strongest = PATCHES.get(path.getAttribute("fill") ?? "") ?? 0
          return Number(path.getAttribute("opacity") ?? 1) <= strongest
        })
        expect(patches).toHaveLength(0)
      })
    }
  }

  it("the beach evening has a sun in the middle of its light", () => {
    for (const shape of SHAPES) {
      const Art = BEACH.evening
      const { container, unmount } = render(<Art shape={shape} />)
      expect(container.querySelectorAll("path[fill='#ffd98a']")).toHaveLength(1)
      unmount()
    }
  })
})
