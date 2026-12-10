import { describe, expect, it } from "vitest"
import type { Colour } from "../src/cards"
import { endWithoutWinner } from "../src/end-without-winner"
import type { Move } from "../src/moves"
import { parseGameState } from "../src/parse-state"
import { toPlayerView } from "../src/player-view"
import { toSpectatorView } from "../src/spectator-view"
import type { GameState } from "../src/state"
import { apply, handOf, ok, play } from "./moves-helpers"
import { stateWith } from "./state-with"

const HANDS = {
  a: ["kovam-1", "red-1-1", "red-2-1", "red-3-1"],
  b: ["red-poda-1", "rainbow-da-1", "neraiya-1", "red-5-1", "green-5-1"],
}

function throwKovam(state: GameState, throwId?: string, colour: Colour = "red") {
  const move: Move = { type: "play", playerId: "a", cardId: "kovam-1", colour }
  return apply(state, throwId === undefined ? move : { ...move, throwId })
}

function silencedB(drawPile?: string[]) {
  const state = stateWith(
    drawPile === undefined
      ? { hands: HANDS, top: "red-7-1" }
      : { hands: HANDS, top: "red-7-1", drawPile }
  )
  const thrown = ok(throwKovam(state, "red-3-1"))
  return ok(apply(thrown, { type: "take", playerId: "b" }))
}

describe("D203 Kovam is a wild", () => {
  it("goes on any card and sets the colour you choose", () => {
    const state = stateWith({ hands: HANDS, top: "blue-7-1" })
    expect(ok(throwKovam(state, "red-3-1", "green")).activeColour).toBe("green")
  })

  it("asks for a colour", () => {
    const state = stateWith({ hands: HANDS, top: "blue-7-1" })
    expect(play(state, "a", "kovam-1")).toEqual({ ok: false, error: "colour_required" })
  })

  it("cannot be played by a silenced player", () => {
    const state = stateWith({ hands: HANDS, top: "red-7-1", silenced: "a" })
    expect(play(state, "a", "kovam-1", "red")).toEqual({ ok: false, error: "silenced" })
  })
})

describe("D9 Kovam", () => {
  it("limits the next player to numbers", () => {
    const silenced = silencedB()
    expect(silenced.turn).toBe("b")
    expect(silenced.silenced).toBe("b")
    expect(play(silenced, "b", "red-poda-1")).toEqual({ ok: false, error: "silenced" })
    expect(play(silenced, "b", "rainbow-da-1", "red")).toEqual({ ok: false, error: "silenced" })
    expect(play(silenced, "b", "neraiya-1", "red")).toEqual({ ok: false, error: "silenced" })
    expect(ok(play(silenced, "b", "red-5-1")).turn).toBe("a")
  })

  it("lets a silenced player play a drawn number but not a drawn power card", () => {
    const drewNumber = ok(apply(silencedB(["red-9-1"]), { type: "draw", playerId: "b" }))
    expect(drewNumber.drawnCardId).toBe("red-9-1")
    expect(ok(play(drewNumber, "b", "red-9-1")).turn).toBe("a")

    const drewPower = ok(apply(silencedB(["red-konjo-1"]), { type: "draw", playerId: "b" }))
    expect(drewPower.drawnCardId).toBeNull()
    expect(drewPower.turn).toBe("a")
    expect(drewPower.silenced).toBeNull()
  })

  it("ends the silence after one turn", () => {
    const afterB = ok(play(silencedB(), "b", "red-5-1"))
    expect(afterB.silenced).toBeNull()
    const backToB = ok(play(afterB, "a", "red-1-1"))
    expect(ok(play(backToB, "b", "red-poda-1")).turn).toBe("b")
  })

  it("cannot be played on a stack", () => {
    const state = stateWith({
      hands: HANDS,
      top: "red-konjo-1",
      turn: "a",
      stack: { count: 2, from: "b", bounced: false },
    })
    expect(play(state, "a", "kovam-1", "red")).toEqual({ ok: false, error: "card_not_playable" })
  })
})

describe("D204 the throw", () => {
  const start = (a: string[] = ["kovam-1", "red-1-1", "red-2-1"]) =>
    stateWith({ hands: { a, b: ["red-poda-1", "blue-5-1"] }, top: "red-7-1" })
  const thrown = () => ok(throwKovam(start(), "red-1-1"))

  it("holds the thrown card for the next player and silences them", () => {
    const state = thrown()
    expect(handOf(state, "a")).toEqual(["red-2-1"])
    expect(state.take).toMatchObject({
      playerId: "b",
      reason: "kovam",
      count: 1,
      keepsTurn: true,
    })
    expect(state.take?.held.map((card) => card.id)).toEqual(["red-1-1"])
    expect(state.silenced).toBe("b")
  })

  it("gives the card on Take, and a thrown number can be played at once", () => {
    const taken = ok(apply(thrown(), { type: "take", playerId: "b" }))
    expect(handOf(taken, "b")).toContain("red-1-1")
    expect(play(taken, "b", "red-poda-1")).toEqual({ ok: false, error: "silenced" })
    expect(ok(play(taken, "b", "red-1-1")).turn).toBe("a")
  })

  it("can carry the call when the throw leaves one card", () => {
    const move: Move = {
      type: "play",
      playerId: "a",
      cardId: "kovam-1",
      colour: "red",
      throwId: "red-1-1",
      call: true,
    }
    expect(ok(apply(start(), move)).onnu).toEqual({ playerId: "a", called: true })
  })

  it("must be given when two or more other cards are held", () => {
    expect(throwKovam(start())).toEqual({ ok: false, error: "throw_required" })
  })

  it.each(["kovam-1", "blue-5-1", "green-9-1"])("cannot be %s", (throwId) => {
    expect(throwKovam(start(), throwId)).toEqual({ ok: false, error: "bad_throw" })
  })

  it("is not made when only one other card is held", () => {
    const state = start(["kovam-1", "red-1-1"])
    expect(ok(throwKovam(state)).take).toBeNull()
    expect(ok(throwKovam(state)).silenced).toBe("b")
    expect(throwKovam(state, "red-1-1")).toEqual({ ok: false, error: "throw_not_allowed" })
  })

  it("is not made by a Kovam that wins", () => {
    const won = ok(throwKovam(start(["kovam-1"])))
    expect(won.winner).toBe("a")
    expect(won.take).toBeNull()
  })

  it("is refused on any other card", () => {
    const move: Move = { type: "play", playerId: "a", cardId: "red-1-1", throwId: "red-2-1" }
    expect(apply(start(), move)).toEqual({ ok: false, error: "throw_not_allowed" })
  })

  it("is in no view until it is taken", () => {
    const state = thrown()
    const views = [toPlayerView(state, "a"), toPlayerView(state, "b"), toSpectatorView(state)]
    expect(JSON.stringify(views)).not.toContain("red-1-1")
  })

  it.each(["ended", "expired"] as const)("goes to its target when the game is %s", (reason) => {
    const finished = endWithoutWinner(thrown(), reason)
    expect(handOf(finished, "b")).toContain("red-1-1")
    expect(finished.take).toBeNull()
    expect(parseGameState(JSON.parse(JSON.stringify(finished)))).toEqual(finished)
  })
})
