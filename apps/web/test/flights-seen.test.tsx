import { render } from "@testing-library/react"
import { isRecord } from "@onnu/rules"
import { animate } from "motion/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { DealLayer } from "../src/table/deal-layer"
import { FlightLayer } from "../src/table/flight-layer"
import { RED_7 } from "./table-fixtures"

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>()
  return { ...actual, animate: vi.fn(actual.animate) }
})

// How often each flying piece had its opacity animated. A second animation replaces the first at
// once, even with a delay, and the piece is then invisible for its whole flight.
function opacityRuns(pieceClass: string): number[] {
  const runs = new Map<Element, number>()
  for (const [target, props] of vi.mocked(animate).mock.calls) {
    if (!(target instanceof HTMLElement) || !target.classList.contains(pieceClass)) continue
    if (isRecord(props) && "opacity" in props) runs.set(target, (runs.get(target) ?? 0) + 1)
  }
  return [...runs.values()]
}

const anchors = (
  <>
    <i data-anchor="deck" />
    <i data-anchor="pile" />
    <i data-anchor="hand" />
    <i data-anchor="seat:b" />
  </>
)

beforeEach(() => {
  vi.mocked(animate).mockClear()
})

describe("D295 every card of several is seen flying", () => {
  it("when another player draws", () => {
    const to = { kind: "seat", playerId: "b" } as const
    render(
      <>
        {anchors}
        <FlightLayer flights={[{ from: { kind: "deck" }, to, card: null, count: 3 }]} faces={[]} />
      </>
    )
    expect(opacityRuns("flight-card")).toEqual([1, 1, 1])
  })

  it("when the cards are dealt", () => {
    render(
      <>
        {anchors}
        <DealLayer order={["b", "a", "b"]} viewer="a" topCard={RED_7} turn={null} />
      </>
    )
    expect(opacityRuns("deal-piece").every((runs) => runs === 1)).toBe(true)
    expect(opacityRuns("deal-piece").length).toBeGreaterThanOrEqual(4)
  })
})
