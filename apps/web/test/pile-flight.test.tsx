import { act, render } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { FLIGHT_MS, type Flight } from "../src/table/flights"
import { LANDING_LIMIT_MS, PileFlightPiece } from "../src/table/pile-flight"
import { RED_7 } from "./table-fixtures"

// happy-dom never ends an animation, so the end is called by hand here.
const ends = vi.hoisted((): (() => void)[] => [])
vi.mock("motion/react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("motion/react")>()),
  animate: () => ({
    finished: new Promise<void>((resolve) => ends.push(resolve)),
    stop: () => undefined,
  }),
}))

const flight = (): Flight => ({
  from: { kind: "deck" },
  to: { kind: "pile" },
  card: RED_7,
  count: 1,
})

function piece(onLanded: () => void, current = flight()): React.ReactNode {
  return (
    <>
      <i data-anchor="deck" />
      <i data-anchor="pile" />
      <PileFlightPiece flight={current} card={RED_7} onLanded={onLanded} />
    </>
  )
}

async function endFlight(): Promise<void> {
  await act(async () => {
    ends.forEach((end) => {
      end()
    })
    await Promise.resolve()
  })
}

describe("D285 the pile changes when the flight ends", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    ends.length = 0
  })

  it("lands when the animation ends, once", async () => {
    const landed = vi.fn()
    render(piece(landed))
    vi.advanceTimersByTime(FLIGHT_MS)
    expect(landed).not.toHaveBeenCalled()
    await endFlight()
    vi.advanceTimersByTime(LANDING_LIMIT_MS)
    expect(landed).toHaveBeenCalledTimes(1)
  })

  it("lands by the limit when the browser never reports an end", () => {
    const landed = vi.fn()
    render(piece(landed))
    vi.advanceTimersByTime(LANDING_LIMIT_MS)
    expect(landed).toHaveBeenCalledTimes(1)
  })

  it("a newer frame does not start the flight again", () => {
    const { rerender } = render(piece(vi.fn()))
    rerender(piece(vi.fn(), flight()))
    expect(ends).toHaveLength(1)
  })

  it("a removed card reports nothing", async () => {
    const landed = vi.fn()
    render(piece(landed)).unmount()
    await endFlight()
    vi.advanceTimersByTime(LANDING_LIMIT_MS)
    expect(landed).not.toHaveBeenCalled()
  })
})
