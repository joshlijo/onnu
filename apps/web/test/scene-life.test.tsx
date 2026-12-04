import { act, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { SceneLife } from "../src/scene/scene-life"

// Vitest blanks css imports, so the stylesheet is read as text.
const lifeCss = readFileSync(resolve(process.cwd(), "src/scene/scene-life.css"), "utf8")

let reduced = false
vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>()
  return { ...actual, useReducedMotion: () => reduced }
})

describe("D107 shared life", () => {
  afterEach(() => {
    reduced = false
  })

  it.each(["dawn", "day", "golden"] as const)(
    "%s has clouds, a kite and birds, no stars",
    (time) => {
      render(<SceneLife time={time} />)
      expect(screen.getAllByTestId("cloud").length).toBeGreaterThan(0)
      expect(screen.getAllByTestId("kite")).toHaveLength(1)
      expect(screen.getAllByTestId("birds")).toHaveLength(1)
      expect(screen.queryAllByTestId("star")).toHaveLength(0)
    }
  )

  it("night has stars and fireflies, no clouds", () => {
    render(<SceneLife time="night" />)
    expect(screen.getAllByTestId("star").length).toBeGreaterThan(0)
    expect(screen.getAllByTestId("firefly").length).toBeGreaterThan(0)
    expect(screen.queryAllByTestId("cloud")).toHaveLength(0)
  })

  it("is hidden from readers and leaves taps to the cards", () => {
    render(<SceneLife time="day" />)
    const layer = screen.getByTestId("scene-life")
    expect(layer.getAttribute("aria-hidden")).toBe("true")
    expect(layer.className).toContain("scene-life")
    expect(lifeCss).toMatch(/\.scene-life\s*{[^}]*pointer-events:\s*none/)
  })

  it("stops moving under reduce motion", () => {
    reduced = true
    render(<SceneLife time="day" />)
    expect(screen.getByTestId("scene-life").className).toContain("still")
    expect(lifeCss).toMatch(/\.scene-life\.still[^{]*{[^}]*animation:\s*none/)
  })

  it("pauses while the page is hidden and runs again when it shows", () => {
    render(<SceneLife time="day" />)
    const layer = screen.getByTestId("scene-life")
    expect(layer.className).not.toContain("paused")
    act(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true })
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(layer.className).toContain("paused")
    act(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: false })
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(layer.className).not.toContain("paused")
    expect(lifeCss).toMatch(/\.scene-life\.paused[^{]*{[^}]*animation-play-state:\s*paused/)
  })

  it("animates only transform and opacity", () => {
    const frames = lifeCss.match(/@keyframes[^{]+{(?:[^{}]*{[^}]*})+\s*}/g) ?? []
    expect(frames.length).toBeGreaterThan(0)
    for (const frame of frames) {
      const props = [...frame.matchAll(/([a-z-]+)\s*:/g)].map((match) => match[1])
      for (const prop of props) expect(["transform", "opacity"]).toContain(prop)
    }
  })
})
