import { StrictMode } from "react"
import type { StateFrame } from "@onnu/protocol"
import { act, fireEvent, render } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { FLIGHT_MS, type Flight } from "../src/table/flights"
import { LANDING_LIMIT_MS, PileFlightPiece } from "../src/table/pile-flight"
import { alreadyDealt } from "./dealt"
import { playerView, stateFrame } from "./frames"
import { handCard, myHand, RAINBOW, RED_7, tableOf } from "./table-fixtures"

// happy-dom never ends an animation, so the end is called by hand here.
const ends = vi.hoisted((): (() => void)[] => [])
const startScales = vi.hoisted((): (number | undefined)[] => [])
const asked = vi.hoisted((): unknown[] => [])
vi.mock("motion/react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("motion/react")>()),
  animate: (_element: Element, props: { scale?: number[] }) => {
    // On a whole table other pieces move too; only a played card has a size.
    if (props.scale !== undefined) {
      startScales.push(props.scale[0])
      asked.push(props)
    }
    return {
      finished: new Promise<void>((resolve) => ends.push(resolve)),
      stop: () => undefined,
    }
  },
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
    startScales.length = 0
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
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

  it("follows the pile when a newer frame moves it, so it still lands on it", () => {
    let pileTop = 300
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
      this: Element
    ) {
      return new DOMRect(200, this.matches('[data-anchor="pile"]') ? pileTop : 0, 80, 120)
    })
    const { rerender, getByTestId } = render(piece(vi.fn()))
    expect(getByTestId("flight").style.translate).toBe("")
    pileTop = 278
    rerender(piece(vi.fn()))
    expect(getByTestId("flight").style.translate).toBe("calc(-50% + 0px) calc(-50% + -22px)")
  })

  it("starts at the seat card's size again when React runs the effect twice", () => {
    render(
      <StrictMode>
        <style>{".flight-card { width: 54px } .discard-top .card { width: 86px }"}</style>
        <i data-anchor="deck" />
        <div data-anchor="pile">
          <div className="discard-top">
            <svg className="card" />
          </div>
        </div>
        <PileFlightPiece flight={flight()} card={RED_7} onLanded={vi.fn()} />
      </StrictMode>
    )
    expect(startScales).toHaveLength(2)
    for (const scale of startScales) expect(scale).toBeCloseTo(54 / 86)
  })

  it("a tapped card leaves from where it was lifted, not the middle of the hand (D294)", () => {
    const from: Flight = { ...flight(), from: { kind: "hand" } }
    const lifted = { current: { cardId: RED_7.id, x: 300, y: 600, width: 82, tilt: 7 } }
    render(
      <>
        <i data-anchor="hand" />
        <i data-anchor="pile" />
        <PileFlightPiece flight={from} card={RED_7} onLanded={vi.fn()} lifted={lifted} />
      </>
    )
    expect(asked.at(-1)).toMatchObject({ x: [300, 0], y: [600, 0], rotate: [7, 0] })
  })

  it("another card's lift is not used", () => {
    const from: Flight = { ...flight(), from: { kind: "hand" } }
    const lifted = { current: { cardId: "other", x: 300, y: 600, width: 82, tilt: 7 } }
    render(
      <>
        <i data-anchor="hand" />
        <i data-anchor="pile" />
        <PileFlightPiece flight={from} card={RED_7} onLanded={vi.fn()} lifted={lifted} />
      </>
    )
    expect(asked.at(-1)).toMatchObject({ x: [0, 0], rotate: [0, 0] })
  })

  it("a removed card reports nothing", async () => {
    const landed = vi.fn()
    render(piece(landed)).unmount()
    await endFlight()
    vi.advanceTimersByTime(LANDING_LIMIT_MS)
    expect(landed).not.toHaveBeenCalled()
  })
})

describe("D294 on the table, a lifted place serves one play", () => {
  const played = (seq: number): StateFrame => ({
    ...stateFrame(seq, playerView({ ...myHand, hand: [RAINBOW], topCard: RED_7 })),
    event: { kind: "played", by: "a", card: RED_7, colour: null, called: false },
  })

  it.each([
    ["in the built game", false],
    ["on a dev server, where React runs each effect twice", true],
  ])("the tapped card leaves from it, and the same card later does not, %s", (_, strict) => {
    alreadyDealt()
    const shown = (state: StateFrame) =>
      strict ? <StrictMode>{tableOf(state)}</StrictMode> : tableOf(state)
    const { rerender } = render(shown(stateFrame(1, myHand)))
    handCard(RED_7.id).getBoundingClientRect = () => new DOMRect(270, 555, 60, 90)
    fireEvent.click(handCard(RED_7.id))
    rerender(shown(played(2)))
    expect(asked.at(-1)).toMatchObject({ x: [300, 0], y: [600, 0] })
    // Drawn again, then played from my other device.
    rerender(shown(stateFrame(3, myHand)))
    rerender(shown(played(4)))
    expect(asked.at(-1)).toMatchObject({ x: [0, 0], y: [0, 0] })
  })
})
