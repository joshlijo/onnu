import { act, fireEvent, render } from "@testing-library/react"
import { isRecord } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { MOVE_WINDOW_MS, useFrameReport } from "../src/frame-times/use-frame-report"
import { playerView, stateFrame } from "./frames"

const FRAME_MS = 16
const sent: unknown[] = []
const fetchFn: typeof fetch = async (input) => {
  if (input instanceof Request) {
    const body: unknown = await input.json()
    const token = input.headers.get("authorization")
    sent.push({ url: new URL(input.url).pathname, token, body })
  }
  return new Response(null, { status: 204 })
}

function Page({
  state,
  dealing = false,
}: {
  state: StateFrame | null
  dealing?: boolean
}): ReactNode {
  useFrameReport(state, "token-1", fetchFn)
  return (
    <>
      <button className="button">Draw</button>
      {dealing ? <div className="deal-layer" /> : null}
    </>
  )
}

const frame = (seq: number, event: StateFrame["event"], over = false): StateFrame => ({
  ...stateFrame(seq, playerView(over ? { status: "finished", winner: "a" } : {})),
  event,
})
const drew: StateFrame["event"] = { kind: "drew", by: "a", count: 1 }

let hidden = false
async function setHidden(next: boolean): Promise<void> {
  hidden = next
  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"))
    await vi.advanceTimersByTimeAsync(0)
  })
}

async function pass(ms: number): Promise<void> {
  await act(() => vi.advanceTimersByTimeAsync(ms))
}

function rows(): unknown[] {
  return sent.flatMap((one): unknown[] =>
    isRecord(one) && isRecord(one.body) && Array.isArray(one.body.rows) ? one.body.rows : []
  )
}

beforeEach(() => {
  sent.length = 0
  hidden = false
  vi.useFakeTimers()
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) =>
    window.setTimeout(() => {
      run(performance.now())
    }, FRAME_MS)
  )
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    window.clearTimeout(id)
  })
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("D297 D298 the frame report", () => {
  it("times a move's frames and sends them when the page is hidden, not before", async () => {
    render(<Page state={frame(2, drew)} />)
    await pass(MOVE_WINDOW_MS + 100)
    expect(sent).toEqual([])
    await setHidden(true)
    expect(sent).toMatchObject([{ url: "/api/frames", token: "Bearer token-1" }])
    expect(rows()).toMatchObject([{ move: "draw", fast: 16, median: 16, worst: 16, slow: 0 }])
  })

  it("sends at the end of a game, once the last card has landed", async () => {
    const { rerender } = render(<Page state={frame(2, drew)} />)
    await pass(MOVE_WINDOW_MS + 100)
    rerender(<Page state={frame(3, drew, true)} />)
    expect(sent).toEqual([])
    await pass(MOVE_WINDOW_MS + 100)
    expect(sent).toHaveLength(1)
  })

  it("does not count the time the page was hidden", async () => {
    render(<Page state={frame(2, drew)} />)
    await pass(100)
    await setHidden(true)
    await pass(5000)
    await setHidden(false)
    await pass(1000)
    await setHidden(true)
    expect(rows()).toMatchObject([{ worst: 16 }])
  })

  it("times a deal from its first moving card, not while it waits for the scene (D302)", async () => {
    const dealt = frame(2, { kind: "dealt", firstPlayerId: "a" })
    const { rerender } = render(<Page state={dealt} />)
    await pass(FRAME_MS * 2)
    // The scene's first paint holds up one frame for half a second.
    vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) =>
      window.setTimeout(() => {
        run(performance.now())
      }, 500)
    )
    await pass(FRAME_MS * 2)
    vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) =>
      window.setTimeout(() => {
        run(performance.now())
      }, FRAME_MS)
    )
    await pass(600)
    rerender(<Page state={dealt} dealing />)
    await pass(2900)
    await setHidden(true)
    expect(rows()).toMatchObject([{ move: "deal", worst: 16, slow: 0 }])
  })

  it("times no deal when no card moves, as in a game already dealt here", async () => {
    render(<Page state={frame(2, { kind: "dealt", firstPlayerId: "a" })} />)
    await pass(4000)
    await setHidden(true)
    expect(rows()).toEqual([])
  })

  it("times a tap on a card or a button until it shows", async () => {
    const { getByRole } = render(<Page state={frame(2, null)} />)
    fireEvent.click(getByRole("button"))
    await pass(100)
    await setHidden(true)
    expect(rows()).toMatchObject([{ move: "tap", count: 1 }])
  })

  it("sends nothing when nothing moved, and a failed send is silent", async () => {
    const { unmount } = render(<Page state={frame(2, null)} />)
    await setHidden(true)
    unmount()
    expect(sent).toEqual([])
  })
})
