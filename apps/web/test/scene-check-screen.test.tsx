import { act, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../src/app"
import { forgetToken, saveToken } from "../src/device-token"
import { SceneCheckScreen } from "../src/screens/scene-check-screen"

// The frame-rate loop runs for 10 seconds in a browser; here the test sets where it is.
const timing: { shownMs: number | null; fps: number | null } = { shownMs: null, fps: null }
vi.mock("../src/places/use-scene-timing", () => ({ useSceneTiming: () => timing }))
// The check page draws the real places, so it keeps the real loaders that test/setup.ts empties.
vi.mock("../src/places/load-place", async (importOriginal) => importOriginal())

const LIST_WAIT_MS = 15_000
const LIST_TEST_MS = 20_000

async function openAt(search: string): Promise<HTMLElement> {
  window.history.replaceState(null, "", `/scenes${search}`)
  await act(async () => {
    render(<SceneCheckScreen />)
    await Promise.resolve()
  })
  return screen.getByTestId("place-scene")
}

describe("D128 the check page", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/")
    timing.shownMs = null
    timing.fps = null
  })

  it("draws the place, band and shape the address asks for", async () => {
    const scene = await openAt("?place=filter-coffee&band=night&shape=tall")
    expect(scene.dataset).toMatchObject({ place: "filter-coffee", band: "night", shape: "tall" })
  })

  it("opens on the bar's evening, the gate's scene, when the address asks for nothing", async () => {
    const scene = await openAt("")
    expect(scene.dataset).toMatchObject({ place: "bar", band: "evening", shape: "wide" })
  })

  it("falls back to the bar's evening for an unknown place", async () => {
    const scene = await openAt("?place=moon&band=dusk&shape=round")
    expect(scene.dataset).toMatchObject({ place: "bar", band: "evening", shape: "wide" })
  })

  it("loads no other place while it is measuring, so they cannot slow the count", async () => {
    timing.shownMs = 900
    await openAt("")
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(screen.queryAllByRole("option", { name: /Filter coffee|The bar/ })).toHaveLength(0)
  })

  // The list waits on the dynamic import of all seven places, which a cold CI runner transforms
  // slowly, so this wait and the test get more time than the 1 s and 5 s defaults.
  it(
    "lists only ported scenes, by their names, once the count is done",
    async () => {
      timing.shownMs = 900
      timing.fps = 58
      await openAt("")
      const options = await screen.findAllByRole(
        "option",
        { name: /Filter coffee|The bar/ },
        { timeout: LIST_WAIT_MS }
      )
      expect(options.map((option) => option.textContent)).toEqual([
        "Filter coffee, Morning",
        "Filter coffee, Day",
        "Filter coffee, Evening",
        "Filter coffee, Night",
        "The bar, Morning",
        "The bar, Day",
        "The bar, Evening",
        "The bar, Night",
      ])
    },
    LIST_TEST_MS
  )

  it("opens at /scenes before any session check and asks the server nothing", async () => {
    saveToken(window.localStorage, "device-token")
    window.history.replaceState(null, "", "/scenes")
    const fetchFn = vi.fn<typeof fetch>()
    await act(async () => {
      render(<App fetchFn={fetchFn} storage={window.localStorage} />)
      await Promise.resolve()
    })
    expect(screen.getByTestId("place-scene").dataset["place"]).toBe("bar")
    expect(fetchFn).not.toHaveBeenCalled()
    forgetToken(window.localStorage)
  })

  it("never says Pass while reduce motion holds the movers still", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    timing.shownMs = 900
    timing.fps = 60
    await openAt("")
    expect(screen.getByTestId("scene-check-result").textContent).toBe("Fail")
    expect(screen.getByTestId("scene-check-still")).toBeDefined()
    vi.unstubAllGlobals()
  })
})
