import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES, type CardId } from "../src/cards"
import { buildDeck } from "../src/deck"
import type { GameState, PlayerId } from "../src/state"
import { apply, ok, play } from "./moves-helpers"
import { stateWith, type StateSpec } from "./state-with"

const TOP = "red-7-1"

// Both piles empty: every card but the top is in a hand. `fillTo` takes whatever the
// fixed hands leave over.
function bothPilesEmpty(
  fixed: Record<PlayerId, CardId[]>,
  fillTo: PlayerId,
  extra: Partial<StateSpec> = {}
): GameState {
  const top = extra.top ?? TOP
  const used = new Set([top, ...Object.values(fixed).flat()])
  const rest = buildDeck(DEFAULT_ROOM_RULES)
    .map((card) => card.id)
    .filter((id) => !used.has(id))
  const hands = { ...fixed, [fillTo]: [...(fixed[fillTo] ?? []), ...rest] }
  return stateWith({ ...extra, hands, top, drawPile: [] })
}

function drawsInTurn(state: GameState, playerIds: PlayerId[]): GameState {
  return playerIds.reduce(
    (current, playerId) => ok(apply(current, { type: "draw", playerId })),
    state
  )
}

const SMALL = { a: ["green-1-1", "green-2-1"], b: ["green-3-1", "green-4-1", "green-5-1"] }

describe("D40 dead game", () => {
  it("ends the game when every seated player in a row draws nothing", () => {
    const state = bothPilesEmpty({ a: SMALL.a, b: SMALL.b }, "c")
    const afterTwo = drawsInTurn(state, ["a", "b"])
    expect(afterTwo.status).toBe("playing")
    expect(afterTwo.emptyDraws).toBe(2)
    const dead = drawsInTurn(afterTwo, ["c"])
    expect(dead.status).toBe("finished")
    expect(dead.endReason).toBe("dead")
  })

  it("the player with the fewest cards wins a dead game", () => {
    const dead = drawsInTurn(bothPilesEmpty({ a: SMALL.a, b: SMALL.b }, "c"), ["a", "b", "c"])
    expect(dead.winner).toBe("a")
  })

  it("a tie for the fewest cards means no winner", () => {
    const state = bothPilesEmpty({ a: SMALL.a, b: ["green-3-1", "green-4-1"] }, "c")
    const dead = drawsInTurn(state, ["a", "b", "c"])
    expect(dead.status).toBe("finished")
    expect(dead.winner).toBeNull()
  })

  it("clears the Onnu window, the drawn card and Kovam when it ends", () => {
    const state = bothPilesEmpty({ a: SMALL.a, b: SMALL.b }, "c", { emptyDraws: 2, silenced: "a" })
    const dead = drawsInTurn(state, ["a"])
    expect(dead.status).toBe("finished")
    expect(dead.onnu).toBeNull()
    expect(dead.drawnCardId).toBeNull()
    expect(dead.silenced).toBeNull()
  })

  it("a played card resets the count", () => {
    const state = bothPilesEmpty({ a: ["red-1-1", "green-2-1"], b: SMALL.b }, "c", {
      emptyDraws: 2,
    })
    expect(ok(play(state, "a", "red-1-1")).emptyDraws).toBe(0)
  })

  it("a drawn card resets the count", () => {
    const state = stateWith({
      hands: { a: SMALL.a, b: SMALL.b, c: ["green-6-1"] },
      top: TOP,
      drawPile: ["blue-1-1"],
      emptyDraws: 2,
    })
    const drawn = ok(apply(state, { type: "draw", playerId: "a" }))
    expect(drawn.emptyDraws).toBe(0)
    expect(drawn.status).toBe("playing")
  })

  it("a take-stack that draws nothing counts as an empty draw", () => {
    const state = bothPilesEmpty({ a: SMALL.a, b: SMALL.b }, "c", {
      emptyDraws: 2,
      top: "red-konjo-1",
      stack: { count: 2, from: "c", bounced: false },
    })
    const dead = ok(apply(state, { type: "take-stack", playerId: "a" }))
    expect(dead.status).toBe("finished")
    expect(dead.endReason).toBe("dead")
  })

  it("a normal win has endReason won", () => {
    const state = stateWith({ hands: { a: ["red-1-1"], b: SMALL.b }, top: TOP })
    const won = ok(play(state, "a", "red-1-1"))
    expect(won.endReason).toBe("won")
    expect(won.winner).toBe("a")
  })
})
