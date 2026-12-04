import { act, renderHook } from "@testing-library/react"
import type { Card } from "@onnu/rules"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { arrivalMs } from "../src/table/flights"
import { useArrivals } from "../src/table/use-arrivals"

function card(index: number): Card {
  return { id: `red-${String(index)}-1`, kind: "number", colour: "red", value: index }
}

type Props = { faces: Card[]; seq: number; flying: boolean }

function setup(initial: Props) {
  return renderHook((props: Props) => useArrivals(props.faces, props.seq, props.flying), {
    initialProps: initial,
  })
}

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe("D116 arrivals", () => {
  it("a new frame's cards arrive", () => {
    const [a, b] = [card(1), card(2)]
    const { result, rerender } = setup({ faces: [], seq: 1, flying: true })
    rerender({ faces: [a, b], seq: 2, flying: true })
    expect([...result.current]).toEqual([a.id, b.id])
  })

  it("cards leave at their own landing time", () => {
    const [a, b] = [card(1), card(2)]
    const { result, rerender } = setup({ faces: [], seq: 1, flying: true })
    rerender({ faces: [a, b], seq: 2, flying: true })
    advance(arrivalMs(0, 2))
    expect([...result.current]).toEqual([b.id])
    advance(arrivalMs(1, 2) - arrivalMs(0, 2))
    expect([...result.current]).toEqual([])
  })

  it("eight cards reveal in order", () => {
    const faces = Array.from({ length: 8 }, (_, index) => card(index))
    const { result, rerender } = setup({ faces: [], seq: 1, flying: true })
    rerender({ faces, seq: 2, flying: true })
    let elapsed = 0
    for (let index = 0; index < faces.length; index++) {
      advance(arrivalMs(index, faces.length) - elapsed)
      elapsed = arrivalMs(index, faces.length)
      expect([...result.current]).toEqual(faces.slice(index + 1).map((face) => face.id))
    }
  })

  it("not flying hides nothing", () => {
    const { result, rerender } = setup({ faces: [], seq: 1, flying: false })
    rerender({ faces: [card(1)], seq: 2, flying: false })
    expect(result.current.size).toBe(0)
  })

  it("a newer frame shows every card", () => {
    const { result, rerender } = setup({ faces: [], seq: 1, flying: true })
    rerender({ faces: [card(1), card(2)], seq: 2, flying: true })
    rerender({ faces: [], seq: 3, flying: true })
    expect(result.current.size).toBe(0)
  })

  it("a resync hides nothing", () => {
    const [a, b] = [card(1), card(2)]
    const { result, rerender } = setup({ faces: [], seq: 1, flying: true })
    rerender({ faces: [a], seq: 2, flying: true })
    rerender({ faces: [a], seq: 2, flying: true })
    expect([...result.current]).toEqual([a.id])
    rerender({ faces: [a, b], seq: 2, flying: true })
    expect([...result.current]).toEqual([a.id])
  })

  it("a real resync repeats the seq without a flight and shows every card", () => {
    const { result, rerender } = setup({ faces: [], seq: 1, flying: true })
    rerender({ faces: [card(1)], seq: 2, flying: true })
    expect(result.current.size).toBe(1)
    rerender({ faces: [card(1)], seq: 2, flying: false })
    expect(result.current.size).toBe(0)
  })

  it("unmounting clears the timers", () => {
    const { rerender, unmount } = setup({ faces: [], seq: 1, flying: true })
    rerender({ faces: [card(1), card(2)], seq: 2, flying: true })
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
