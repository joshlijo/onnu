import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { SCENE_WAIT_MS } from "../src/places/use-scene-ready"
import { stateFrame } from "./frames"
import { myHand, tableOf as table } from "./table-fixtures"

// The setup file gives table tests no scenery, so here every place gets one small scene.
vi.mock("../src/places/load-place", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/places/load-place")>()
  const { PLACE_IDS } = await import("../src/places/place-ids")
  const art = () => <svg data-testid="scene-frame" />
  const bands = { morning: art, day: art, evening: art, night: art }
  return {
    ...actual,
    PLACE_LOADERS: Object.fromEntries(PLACE_IDS.map((id) => [id, () => Promise.resolve(bands)])),
  }
})

beforeEach(() => {
  window.localStorage.clear()
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

it("D302 the cards leave as soon as the scene is painted, well before the limit", async () => {
  await act(async () => {
    render(table(stateFrame(1, myHand)))
    await vi.advanceTimersByTimeAsync(0)
  })
  expect(screen.queryByTestId("scene-frame")).not.toBeNull()
  expect(screen.queryByTestId("deal-layer")).toBeNull()
  await act(() => vi.advanceTimersByTimeAsync(SCENE_WAIT_MS / 10))
  expect(screen.queryByTestId("deal-layer")).not.toBeNull()
})
