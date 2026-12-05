import { act, render, screen, type RenderResult } from "@testing-library/react"
import type { ReactElement } from "react"
import { describe, expect, it } from "vitest"
import { SceneFrame } from "../src/places/draw/scene-frame"
import type { PlaceBands } from "../src/places/place-types"
import type { PlaceLoaders } from "../src/places/load-place"
import { PlaceScene } from "../src/places/place-scene"
import { BAND_BASE } from "../src/places/time-band"

const drawnBands: PlaceBands = {
  evening: ({ shape }) => (
    <SceneFrame sceneId="t" shape={shape} art={<rect />} movers={<g data-mover="m" />} />
  ),
}

// React retries a component waiting on `use` only inside an async act in tests; a browser
// retries by itself once the place's chunk arrives.
async function renderSettled(ui: ReactElement): Promise<RenderResult> {
  let result: RenderResult | undefined
  await act(async () => {
    result = render(ui)
    await Promise.resolve()
  })
  if (result === undefined) throw new Error("render did not run")
  return result
}

const working: PlaceLoaders = { bar: () => Promise.resolve(drawnBands) }

describe("D127 one place loads lazily behind the band's colour", () => {
  it("shows the band's colour at once, then the drawn scene", async () => {
    await renderSettled(<PlaceScene place="bar" band="evening" shape="tall" loaders={working} />)
    const wrapper = screen.getByTestId("place-scene")
    expect(wrapper.getAttribute("data-place")).toBe("bar")
    expect(wrapper.getAttribute("data-band")).toBe("evening")
    expect(wrapper.getAttribute("data-shape")).toBe("tall")
    expect(wrapper.style.background).toBe(BAND_BASE.evening)
    expect(await screen.findByTestId("scene-frame")).toBeDefined()
  })

  it("shows only the colour for a band that is not drawn yet", async () => {
    await renderSettled(<PlaceScene place="bar" band="morning" shape="wide" loaders={working} />)
    expect(screen.getByTestId("place-scene").style.background).toBe(BAND_BASE.morning)
    expect(screen.queryByTestId("scene-frame")).toBeNull()
  })

  it("shows only the colour for a place that is not ported yet", () => {
    render(<PlaceScene place="metro" band="day" shape="wide" loaders={working} />)
    expect(screen.getByTestId("place-scene").style.background).toBe(BAND_BASE.day)
    expect(screen.queryByTestId("scene-frame")).toBeNull()
  })

  it("keeps the table playable when the place's chunk fails, and retries on the next mount", async () => {
    let calls = 0
    const flaky: PlaceLoaders = {
      bar: () => {
        calls += 1
        return calls === 1 ? Promise.reject(new Error("chunk gone")) : Promise.resolve(drawnBands)
      },
    }
    const first = await renderSettled(
      <PlaceScene place="bar" band="evening" shape="wide" loaders={flaky} />
    )
    expect(screen.getByTestId("place-scene").style.background).toBe(BAND_BASE.evening)
    expect(screen.queryByTestId("scene-frame")).toBeNull()
    expect(calls).toBe(1)
    first.unmount()

    await renderSettled(<PlaceScene place="bar" band="evening" shape="wide" loaders={flaky} />)
    expect(await screen.findByTestId("scene-frame")).toBeDefined()
    expect(calls).toBe(2)
  })

  it("does not draw the scene again when only the screen around it changes", async () => {
    let draws = 0
    const counted: PlaceLoaders = {
      bar: () =>
        Promise.resolve({
          evening: () => {
            draws += 1
            return <svg data-testid="scene-frame" />
          },
        }),
    }
    const scene = <PlaceScene place="bar" band="evening" shape="wide" loaders={counted} />
    const { rerender } = await renderSettled(<div data-step="1">{scene}</div>)
    await screen.findByTestId("scene-frame")
    const before = draws
    rerender(
      <div data-step="2">
        <PlaceScene place="bar" band="evening" shape="wide" loaders={counted} />
      </div>
    )
    expect(draws).toBe(before)
  })
})
