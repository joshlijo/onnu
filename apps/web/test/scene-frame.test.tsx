import { act, render, renderHook, screen } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { SceneFrame } from "../src/places/draw/scene-frame"
import { PHONE_QUERY, useSceneShape } from "../src/places/scene-shape"
import { REDUCE_MOTION_QUERY } from "../src/places/use-media-query"

// Vitest blanks css imports, so the stylesheets are read as text.
const read = (path: string): string => readFileSync(resolve(process.cwd(), path), "utf8")
const moversCss = read("src/places/movers.css")
const placeStylesheets = (): string[] =>
  readdirSync(resolve(process.cwd(), "src/places"), { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".css"))
    .map((file) => `src/places/${file}`)
const handCss = read("src/table/hand.css")

function Frame({ shape }: { shape: "wide" | "tall" }): ReactNode {
  return (
    <SceneFrame
      sceneId="s"
      shape={shape}
      edge={3}
      grain={0.24}
      art={<rect data-testid="art" width="10" height="10" />}
      movers={<g data-mover="bus" />}
    />
  )
}

describe("D124 wide and tall frames", () => {
  it.each([
    ["wide", "0 0 1600 900"],
    ["tall", "0 0 390 844"],
  ] as const)("%s fills the screen on a %s view box", (shape, viewBox) => {
    render(<Frame shape={shape} />)
    const frame = screen.getByTestId("scene-frame")
    expect(frame.getAttribute("viewBox")).toBe(viewBox)
    expect(frame.getAttribute("preserveAspectRatio")).toBe("xMidYMid slice")
  })
})

describe("D126 the frame's filters", () => {
  it("wobbles the art's edges and keeps the movers out of the wobble", () => {
    render(<Frame shape="wide" />)
    const artGroup = screen.getByTestId("art").parentElement
    expect(artGroup?.getAttribute("filter")).toBe("url(#s-edge)")
    const mover = document.querySelector("[data-mover]")
    expect(mover).not.toBeNull()
    expect(artGroup?.contains(mover)).toBe(false)
    expect(document.getElementById("s-edge")).not.toBeNull()
  })

  // WebKit draws nothing when a filter's area grows too large, and left unset the area follows
  // whatever a scene draws off screen.
  it.each([
    ["wide", { x: "-3", y: "-3", width: "1606", height: "906" }],
    ["tall", { x: "-3", y: "-3", width: "396", height: "850" }],
  ] as const)("pins the %s edge filter to the scene, not to what the art draws", (shape, area) => {
    render(<Frame shape={shape} />)
    const filter = document.getElementById("s-edge")
    expect(filter?.getAttribute("filterUnits")).toBe("userSpaceOnUse")
    for (const [name, value] of Object.entries(area)) {
      expect(filter?.getAttribute(name)).toBe(value)
    }
  })

  it("lays the grain over everything at the scene's opacity", () => {
    render(<Frame shape="wide" />)
    const grain = document.querySelector('[filter="url(#s-grain)"]')
    expect(grain?.getAttribute("opacity")).toBe("0.24")
    expect(document.getElementById("s-grain")).not.toBeNull()
  })

  it("leaves out a filter the scene does not ask for", () => {
    render(<SceneFrame sceneId="p" shape="tall" art={<rect data-testid="bare" />} />)
    expect(document.getElementById("p-edge")).toBeNull()
    expect(document.getElementById("p-grain")).toBeNull()
    // As the mockups' tall scenes: no empty defs, the art straight in the svg.
    expect(document.querySelector("defs")).toBeNull()
    expect(screen.getByTestId("bare").parentElement).toBe(screen.getByTestId("scene-frame"))
  })
})

describe("D126 the edges on very large screens", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const screenOf = (width: number, height: number, pixelRatio: number): void => {
    vi.stubGlobal("innerWidth", width)
    vi.stubGlobal("innerHeight", height)
    vi.stubGlobal("devicePixelRatio", pixelRatio)
  }

  it.each([
    ["a phone", "tall", 430, 932, 3],
    ["a large laptop", "wide", 1728, 1000, 2],
    ["a 27 inch display", "wide", 2560, 1330, 2],
  ] as const)("keeps them on %s", (_name, shape, width, height, ratio) => {
    screenOf(width, height, ratio)
    render(<Frame shape={shape} />)
    expect(screen.getByTestId("art").parentElement?.getAttribute("filter")).toBe("url(#s-edge)")
  })

  it.each([
    ["very wide", 3008, 1600, 2],
    ["very tall for its width", 1600, 1540, 2],
  ])("draws the art without them on a screen that is %s", (_name, width, height, ratio) => {
    screenOf(width, height, ratio)
    render(<Frame shape="wide" />)
    expect(document.getElementById("s-edge")).toBeNull()
    expect(screen.getByTestId("art").parentElement).toBe(screen.getByTestId("scene-frame"))
  })

  it("drops and restores them as the window is resized", () => {
    screenOf(1440, 800, 2)
    render(<Frame shape="wide" />)
    const resizeTo = (width: number, height: number): void => {
      act(() => {
        screenOf(width, height, 2)
        window.dispatchEvent(new Event("resize"))
      })
    }
    resizeTo(3008, 1600)
    expect(document.getElementById("s-edge")).toBeNull()
    resizeTo(1440, 800)
    expect(document.getElementById("s-edge")).not.toBeNull()
  })
})

describe("D125 movers sit behind the game and rest when they should", () => {
  it("is hidden from readers and leaves taps to the cards", () => {
    render(<Frame shape="wide" />)
    const frame = screen.getByTestId("scene-frame")
    expect(frame.getAttribute("aria-hidden")).toBe("true")
    expect(frame.getAttribute("class")).toContain("scene-frame")
    expect(moversCss).toMatch(/\.scene-frame\s*{[^}]*pointer-events:\s*none/)
  })

  it("stops the movers when the device's reduce motion turns on while the scene is open", () => {
    let reduce = false
    const listeners = new Set<() => void>()
    vi.stubGlobal("matchMedia", (query: string) => ({
      get matches() {
        return query === REDUCE_MOTION_QUERY && reduce
      },
      addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
    }))
    render(<Frame shape="wide" />)
    const frame = screen.getByTestId("scene-frame")
    expect(frame.getAttribute("class")).not.toContain("still")
    act(() => {
      reduce = true
      for (const listener of listeners) listener()
    })
    expect(frame.getAttribute("class")).toContain("still")
    expect(screen.getByTestId("art")).toBeDefined()
    expect(moversCss).toMatch(/\.scene-frame\.still[^{]*{[^}]*animation:\s*none/)
    vi.unstubAllGlobals()
  })

  it("pauses while the page is hidden and runs again when it shows", () => {
    render(<Frame shape="wide" />)
    const frame = screen.getByTestId("scene-frame")
    expect(frame.getAttribute("class")).not.toContain("paused")
    act(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: true })
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(frame.getAttribute("class")).toContain("paused")
    act(() => {
      Object.defineProperty(document, "hidden", { configurable: true, value: false })
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(frame.getAttribute("class")).not.toContain("paused")
    expect(moversCss).toMatch(/\.scene-frame\.paused[^{]*{[^}]*animation-play-state:\s*paused/)
  })

  it.each(placeStylesheets())("%s animates only transform and opacity", (path) => {
    const frames = read(path).match(/@keyframes[^{]+{(?:[^{}]*{[^}]*})+\s*}/g) ?? []
    expect(frames.length).toBeGreaterThan(0)
    for (const frame of frames) {
      const props = [...frame.matchAll(/([a-z-]+)\s*:/g)].map((match) => match[1])
      for (const prop of props) expect(["transform", "opacity"]).toContain(prop)
    }
  })

  it("starts the bar's waiter already in the room, so he is seen through the whole count", () => {
    const walk = /\.bar-walk\s*{([^}]*)}/.exec(read("src/places/bar/bar.css"))?.[1] ?? ""
    expect(walk).toMatch(/animation-delay:\s*-4s/)
  })

  it("draws every place's movers with a stylesheet", () => {
    expect(placeStylesheets()).toContain("src/places/filter-coffee/filter-coffee.css")
    expect(placeStylesheets()).toContain("src/places/bar/bar.css")
  })
})

describe("D124 the scene switches shape with the phone table", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("uses the phone table's breakpoint", () => {
    expect(handCss).toContain(`@media ${PHONE_QUERY}`)
  })

  it("turns tall the moment the window narrows past the breakpoint", () => {
    let matches = false
    const listeners = new Set<() => void>()
    vi.stubGlobal("matchMedia", (query: string) => ({
      get matches() {
        return query === PHONE_QUERY && matches
      },
      addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
    }))
    const { result } = renderHook(() => useSceneShape())
    expect(result.current).toBe("wide")
    act(() => {
      matches = true
      for (const listener of listeners) listener()
    })
    expect(result.current).toBe("tall")
  })
})
