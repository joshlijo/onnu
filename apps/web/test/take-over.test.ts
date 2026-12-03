import { describe, expect, it } from "vitest"
import { takeOverAtOnce, type TakeOverScope, type WaitEvent } from "../src/sw/take-over"

// A stand-in for the worker's global scope: records each listener and each call.
function fakeScope() {
  const calls: string[] = []
  const listeners = new Map<string, (event: WaitEvent) => void>()
  const scope: TakeOverScope = {
    skipWaiting: () => {
      calls.push("skipWaiting")
      return Promise.resolve()
    },
    clients: {
      claim: () => {
        calls.push("claim")
        return Promise.resolve()
      },
    },
    addEventListener: (type, listener) => {
      listeners.set(type, listener)
    },
  }
  // Fires one event and returns what it asked the browser to wait for.
  function fire(type: string): Promise<unknown>[] {
    const waited: Promise<unknown>[] = []
    listeners.get(type)?.({ waitUntil: (promise) => waited.push(promise) })
    return waited
  }
  return { scope, calls, fire }
}

describe("D73 a new worker takes over at once (A23)", () => {
  it("install skips waiting, so a deployed worker replaces the running one", async () => {
    const { scope, calls, fire } = fakeScope()
    takeOverAtOnce(scope)
    const waited = fire("install")
    expect(calls).toEqual(["skipWaiting"])
    expect(waited).toHaveLength(1)
    await Promise.all(waited)
  })

  it("activate claims the open pages", async () => {
    const { scope, calls, fire } = fakeScope()
    takeOverAtOnce(scope)
    const waited = fire("activate")
    expect(calls).toEqual(["claim"])
    expect(waited).toHaveLength(1)
    await Promise.all(waited)
  })

  it("adds no other listener: still no fetch handler and no cache (D73)", () => {
    const { scope, fire } = fakeScope()
    takeOverAtOnce(scope)
    expect(fire("fetch")).toEqual([])
  })
})
