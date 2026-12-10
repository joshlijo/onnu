import type { PlayerId, Tally } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import type { RoomScore, ScoredGame } from "../src/room-score"
import { addUp } from "../src/score"

const NONE = { biggestStack: 0, mostDrawn: 0, timesCaught: 0 }

function game(
  seatIds: PlayerId[],
  winner: PlayerId,
  finishedAt: number,
  tally: Tally | null = NONE
): ScoredGame {
  return { setKey: [...seatIds].sort().join(","), seatIds, winner, finishedAt, tally }
}

const member = (id: string) => ({ id, name: `name ${id}`, avatar: "cat" })

function room(...games: ScoredGame[]): RoomScore {
  return { games, members: ["me", "p", "r", "s"].map(member) }
}

const wins = (rooms: RoomScore[], partnerId: string | null = null) =>
  addUp("me", partnerId, rooms).cards.map((card) =>
    card.players.map((player) => [player.id, player.wins])
  )

describe("D179 the score cards", () => {
  it("has none, and stats of zero, with no games", () => {
    expect(addUp("me", null, [])).toEqual({ cards: [], stats: NONE })
  })

  it("adds up one pair's games across rooms, from the first of them", () => {
    const rooms = [
      room(game(["me", "p"], "me", 30), game(["me", "p"], "p", 40)),
      room(game(["p", "me"], "me", 10)),
    ]
    expect(wins(rooms)).toEqual([
      [
        ["me", 2],
        ["p", 1],
      ],
    ])
    expect(addUp("me", null, rooms).cards[0]?.since).toBe(10)
  })

  it("is one card for the same players in any seat order", () => {
    const rooms = [room(game(["me", "p", "r"], "r", 1), game(["r", "me", "p"], "me", 2))]
    expect(addUp("me", null, rooms).cards).toHaveLength(1)
  })

  it("puts you first, whichever seat you had", () => {
    const [card] = addUp("me", null, [room(game(["p", "me"], "me", 1))]).cards
    expect(card?.players[0]).toEqual({ id: "me", name: "name me", avatar: "cat", wins: 1 })
  })

  it.each([
    ["three wins after a loss", ["p", "me", "me", "me"], 3],
    ["a loss in the newest game", ["me", "me", "p"], 0],
    ["one win", ["me"], 1],
  ])("counts the streak: %s", (_label, winners, streak) => {
    const games = winners.map((winner, at) => game(["me", "p"], winner, at + 1))
    expect(addUp("me", null, [room(...games.reverse())]).cards[0]?.streak).toBe(streak)
  })

  it("puts your partner first, then the newest game", () => {
    const rooms = [
      room(game(["me", "p"], "me", 1)),
      room(game(["me", "r"], "me", 5)),
      room(game(["me", "s"], "me", 9)),
    ]
    const others = addUp("me", "p", rooms).cards.map((card) => card.players[1]?.id)
    expect(others).toEqual(["p", "s", "r"])
  })

  it("does not take a bigger group with your partner for your partner's card", () => {
    const rooms = [room(game(["me", "p", "r"], "me", 1)), room(game(["me", "s"], "me", 9))]
    expect(addUp("me", "p", rooms).cards[0]?.players[1]?.id).toBe("s")
  })

  it("shows the name from the room with the newest game", () => {
    const renamed = { id: "p", name: "new name", avatar: "fox" }
    const rooms = [
      { games: [game(["me", "p"], "me", 9)], members: [member("me"), renamed] },
      room(game(["me", "p"], "me", 1)),
    ]
    expect(addUp("me", null, rooms).cards[0]?.players[1]).toMatchObject(renamed)
  })
})

describe("D213 the fun stats", () => {
  it("takes the largest and the total from the first card's games only", () => {
    const rooms = [
      room(
        game(["me", "p"], "me", 1, { biggestStack: 8, mostDrawn: 2, timesCaught: 1 }),
        game(["me", "p"], "p", 2, { biggestStack: 4, mostDrawn: 6, timesCaught: 2 }),
        game(["me", "p"], "p", 3, null)
      ),
      room(game(["me", "r"], "me", 0, { biggestStack: 20, mostDrawn: 20, timesCaught: 20 })),
    ]
    expect(addUp("me", "p", rooms).stats).toEqual({
      biggestStack: 8,
      mostDrawn: 6,
      timesCaught: 3,
    })
  })
})
