import { act, renderHook } from "@testing-library/react"
import type { GameEvent, StateFrame } from "@onnu/protocol"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { CRY_MS } from "../src/table/crying"
import { useCrying } from "../src/table/use-crying"
import { stateFrame } from "./frames"

const TOOK: GameEvent = { kind: "took-stack", by: "b", count: 4 }

function frame(seq: number, event: GameEvent | null, game = 1): StateFrame {
  return { ...stateFrame(seq), event, game }
}

function watch(first: StateFrame) {
  return renderHook((state: StateFrame) => useCrying(state), { initialProps: first })
}

const pass = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe("D231 crying lasts about three seconds", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("keeps crying its full time when a new frame arrives", () => {
    const hook = watch(frame(1, TOOK))
    expect([...hook.result.current]).toEqual(["b"])
    pass(1000)
    hook.rerender(frame(2, { kind: "passed", by: "a" }))
    expect([...hook.result.current]).toEqual(["b"])
    pass(CRY_MS - 1001)
    expect([...hook.result.current]).toEqual(["b"])
    pass(1)
    expect([...hook.result.current]).toEqual([])
  })

  it("starts none on a rejoin, which carries no event", () => {
    expect([...watch(frame(9, null)).result.current]).toEqual([])
  })

  it("empties for a rematch, and the old timer cannot end a new cry early", () => {
    const hook = watch(frame(1, TOOK))
    pass(2000)
    hook.rerender(frame(1, null, 2))
    expect([...hook.result.current]).toEqual([])
    hook.rerender(frame(2, TOOK, 2))
    pass(CRY_MS - 1)
    expect([...hook.result.current]).toEqual(["b"])
  })
})
