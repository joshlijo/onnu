import { act, render, renderHook, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { SceneFrame } from "../src/places/draw/scene-frame"
import type { PlaceLoaders } from "../src/places/load-place"
import type { BandArt } from "../src/places/place-types"
import { PlaceScene } from "../src/places/place-scene"
import { SCENE_WAIT_MS, useSceneReady } from "../src/places/use-scene-ready"
import { dealDurationMs } from "../src/table/deal-order"
import { stateFrame } from "./frames"
import { myHand, tableOf as table } from "./table-fixtures"

const FRAME_MS = 17

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

const art: BandArt = ({ shape }) => <SceneFrame sceneId="t" shape={shape} art={<rect />} />

describe("D302 the scene is ready once it has been painted", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("is ready two frames after the scene is drawn, not before", () => {
    const { result } = renderHook(() => useSceneReady())
    wait(5 * FRAME_MS)
    expect(result.current.ready).toBe(false)
    act(() => {
      result.current.onShown()
    })
    wait(FRAME_MS)
    expect(result.current.ready).toBe(false)
    wait(FRAME_MS)
    expect(result.current.ready).toBe(true)
  })

  it("stops waiting for a scene that is slow to arrive", () => {
    const { result } = renderHook(() => useSceneReady())
    wait(SCENE_WAIT_MS - 1)
    expect(result.current.ready).toBe(false)
    wait(1)
    expect(result.current.ready).toBe(true)
  })
})

describe("D302 the scene says when it is on the page", () => {
  const show = async (loaders: PlaceLoaders): Promise<number> => {
    const onShown = vi.fn()
    await act(async () => {
      render(<PlaceScene place="bar" band="day" shape="tall" loaders={loaders} onShown={onShown} />)
      await Promise.resolve()
    })
    return onShown.mock.calls.length
  }

  it("once it is drawn", async () => {
    const bands = { morning: art, day: art, evening: art, night: art }
    expect(await show({ bar: () => Promise.resolve(bands) })).toBe(1)
  })

  it("when it fails to load, so the deal does not wait for nothing", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    expect(await show({ bar: () => Promise.reject(new Error("gone")) })).toBe(1)
    vi.restoreAllMocks()
  })
})

describe("D302 the deal waits for the scene", () => {
  const dealing = () => screen.getByTestId("table").getAttribute("data-dealing")

  beforeEach(() => {
    window.localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("keeps the hand hidden and no card moving, then deals in full", () => {
    render(table(stateFrame(1, myHand)))
    expect(dealing()).toBe("true")
    expect(screen.queryByTestId("deal-layer")).toBeNull()
    wait(SCENE_WAIT_MS)
    expect(screen.queryByTestId("deal-layer")).not.toBeNull()
    wait(dealDurationMs(9) - 1)
    expect(dealing()).toBe("true")
    wait(1)
    expect(dealing()).toBeNull()
  })

  it("counts as dealt from the start, so a reload while waiting does not deal again", () => {
    const { unmount } = render(table(stateFrame(1, myHand)))
    unmount()
    render(table(stateFrame(1, myHand)))
    expect(dealing()).toBeNull()
  })
})
