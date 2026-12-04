import { render } from "@testing-library/react"
import { isRecord, type Card } from "@onnu/rules"
import type { StateFrame } from "@onnu/protocol"
import { animate } from "motion/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { playerView, stateFrame } from "./frames"
import { alreadyDealt } from "./dealt"
import { myHand, tableOf as table } from "./table-fixtures"

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>()
  return { ...actual, animate: vi.fn(actual.animate) }
})

const ADDI: Card = { id: "addi-venuma-1", kind: "addi-venuma" }
const SEAT_B_RIGHT = 260
const SEAT_C_RIGHT = 460
// Where the marker stands: the box's right edge less the corner inset (seat-anchors.ts).
const INSET = 14
let seatBRight = SEAT_B_RIGHT

beforeEach(() => {
  alreadyDealt()
  seatBRight = SEAT_B_RIGHT
  vi.mocked(animate).mockClear()
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const anchor = this.getAttribute("data-anchor")
    if (anchor === "seat:b") return new DOMRect(seatBRight - 160, 10, 160, 100)
    if (anchor === "seat:c") return new DOMRect(SEAT_C_RIGHT - 160, 10, 160, 100)
    return new DOMRect(0, 0, 0, 0)
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

function markerCalls() {
  return vi
    .mocked(animate)
    .mock.calls.filter(
      ([target]) => target instanceof HTMLElement && target.classList.contains("chappal-marker")
    )
}

function xOf(call: ReturnType<typeof markerCalls>[number] | undefined): unknown {
  const props = call?.[1]
  return isRecord(props) ? props.x : undefined
}

function turnOf(seq: number, turn: string, event: StateFrame["event"] = null): StateFrame {
  return { ...stateFrame(seq, playerView({ ...myHand, turn })), event }
}

describe("D103 marker placement", () => {
  it("a rematch's marker lands where the deal left it, with no second hop", () => {
    const { rerender } = render(table(turnOf(1, "b")))
    const finished = stateFrame(2, playerView({ ...myHand, turn: "b", status: "finished" }))
    rerender(table(finished))
    vi.mocked(animate).mockClear()
    rerender(table(turnOf(3, "c")))
    expect(xOf(markerCalls().at(-1))).toBe(SEAT_C_RIGHT - INSET)
  })

  it("it is placed by an animation that also brings it into view", () => {
    render(table(turnOf(1, "b")))
    const props = markerCalls()[0]?.[1]
    expect(isRecord(props) && "opacity" in props).toBe(true)
  })

  it("the same player's box moving moves the marker with it, without a hop", () => {
    const { rerender } = render(table(turnOf(1, "b")))
    seatBRight = 300
    rerender(table(turnOf(2, "b")))
    expect(xOf(markerCalls().at(-1))).toBe(300 - INSET)
  })

  it("a second Addi venuma in a row spins it again", () => {
    const addiBy = (seq: number, by: string, next: string): StateFrame =>
      turnOf(seq, next, { kind: "played", by, card: ADDI, colour: "red", called: false })
    const { rerender } = render(table(turnOf(1, "c")))
    rerender(table(addiBy(2, "c", "b")))
    rerender(table(addiBy(3, "b", "c")))
    const spins = vi
      .mocked(animate)
      .mock.calls.filter(
        ([target, props]) =>
          target instanceof HTMLElement &&
          target.classList.contains("chappal-spin") &&
          isRecord(props) &&
          "rotate" in props
      )
    expect(spins).toHaveLength(2)
  })
})
