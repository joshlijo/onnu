import { act, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../src/app"
import { forgetToken, saveToken } from "../src/device-token"
import { SceneCheckScreen } from "../src/screens/scene-check-screen"

// The frame-rate loop runs for 10 seconds in a browser; here the test sets where it is.
const timing: { shownMs: number | null; fps: number | null } = { shownMs: null, fps: null }
vi.mock("../src/places/use-scene-timing", () => ({ useSceneTiming: () => timing }))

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

  it.each([
    ["an unported place", "?place=metro&band=morning&shape=tall"],
    ["an unknown place", "?place=moon&band=dusk&shape=round"],
  ])("falls back to the bar's evening for %s", async (_name, search) => {
    const scene = await openAt(search)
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

  it("lists only ported scenes, by their names, once the count is done", async () => {
    timing.shownMs = 900
    timing.fps = 58
    await openAt("")
    const options = await screen.findAllByRole("option", { name: /Filter coffee|The bar/ })
    expect(options.map((option) => option.textContent)).toEqual([
      "Filter coffee, Morning",
      "Filter coffee, Day",
      "Filter coffee, Evening",
      "Filter coffee, Night",
      "The bar, Evening",
    ])
  })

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

  it("falls back to the bar's evening for a drawn place in a band not drawn yet", async () => {
    await openAt("?place=bar&band=morning&shape=tall")
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(screen.getByTestId("place-scene").dataset).toMatchObject({
      place: "bar",
      band: "evening",
      shape: "tall",
    })
  })
})
