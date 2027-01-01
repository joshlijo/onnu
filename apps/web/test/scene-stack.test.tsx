import { act, render, screen } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Mover, MoverSheet, SceneStack, Still } from "../src/places/draw/scene-stack"
import { REDUCE_MOTION_QUERY } from "../src/places/use-media-query"
import { read } from "./css-text"

function Stack(): ReactNode {
  return (
    <SceneStack sceneId="s" edge={3} grain={0.26}>
      <Still>
        <rect data-testid="back" />
      </Still>
      <Mover className="walk" name="waiter">
        <Mover className="bob">
          <MoverSheet>
            <rect data-testid="walker" />
          </MoverSheet>
        </Mover>
      </Mover>
      <Still>
        <rect data-testid="front" />
      </Still>
    </SceneStack>
  )
}

const frame = (): HTMLElement => screen.getByTestId("scene-frame")

describe("D281 a scene drawn as a stack", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("wobbles the still sheets and keeps every mover outside a filter", () => {
    render(<Stack />)
    for (const id of ["back", "front"]) {
      expect(screen.getByTestId(id).parentElement?.getAttribute("filter")).toBe("url(#s-edge)")
    }
    expect(document.getElementById("s-edge")).not.toBeNull()
    expect(screen.getByTestId("walker").closest("[filter]")).toBeNull()
  })

  it("keeps the order of the code, with the grain on top", () => {
    render(<Stack />)
    const order = [...frame().querySelectorAll('[data-testid], [filter="url(#s-grain)"]')]
    expect(order.map((element) => element.getAttribute("data-testid"))).toEqual([
      "back",
      "walker",
      "front",
      null,
    ])
    expect(order.at(-1)?.getAttribute("opacity")).toBe("0.26")
  })

  it("moves HTML elements, not svg ones, and names the mover", () => {
    render(<Stack />)
    const walker = frame().querySelector('[data-mover="waiter"]')
    expect(walker).toBeInstanceOf(HTMLDivElement)
    expect(walker?.classList.contains("walk")).toBe(true)
    expect(walker?.firstElementChild).toBeInstanceOf(HTMLDivElement)
  })

  it("draws without the edges on a screen past A61's limit", () => {
    vi.stubGlobal("innerWidth", 3008)
    vi.stubGlobal("innerHeight", 1600)
    vi.stubGlobal("devicePixelRatio", 2)
    render(<Stack />)
    expect(document.getElementById("s-edge")).toBeNull()
    expect(screen.getByTestId("back").closest("[filter]")).toBeNull()
  })

  it("is hidden from readers, and stands still under reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === REDUCE_MOTION_QUERY,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    render(<Stack />)
    expect(frame().getAttribute("aria-hidden")).toBe("true")
    expect(frame().classList.contains("still")).toBe(true)
  })

  it("pauses while the page is hidden", () => {
    render(<Stack />)
    expect(frame().classList.contains("paused")).toBe(false)
    vi.spyOn(document, "hidden", "get").mockReturnValue(true)
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(frame().classList.contains("paused")).toBe(true)
  })

  it("measures a mover's distance in scene units, so it scales with the art", () => {
    const css = read("src/places/movers.css")
    expect(css).toMatch(/\.scene-stack\s*{[^}]*container-type:\s*size/)
    expect(css).toMatch(
      /\.scene-mover\s*{[^}]*--u:\s*max\(calc\(100cqw \/ 390\), calc\(100cqh \/ 844\)\)/
    )
  })

  it("rests the bar's waiter off the screen when nothing moves, as before", () => {
    const rule = /\.bar-walk-tall\s*{([^}]*)}/.exec(read("src/places/bar/bar.css"))?.[1] ?? ""
    expect(rule).toMatch(/transform:\s*translateX\(calc\(562\.5 \* var\(--u\)\)\)/)
    expect(rule).toMatch(/animation-delay:\s*-4s/)
  })
})
