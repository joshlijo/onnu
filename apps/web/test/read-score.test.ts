import { describe, expect, it } from "vitest"
import { readScoreBody } from "../src/score/read-score"
import { GROUP_CARD, PAIR_CARD, scoreOf } from "./score-fixtures"

const BODY = scoreOf(PAIR_CARD, GROUP_CARD)
const [you] = PAIR_CARD.players

describe("D180 reading GET /api/score", () => {
  it("reads a full body back", () => {
    expect(readScoreBody(BODY)).toEqual(BODY)
  })

  it("reads an empty one, with a partner's avatar", () => {
    const empty = { ...scoreOf(), partnerAvatar: "fox" }
    expect(readScoreBody(empty)).toEqual(empty)
  })

  it.each([
    ["an extra key", { ...BODY, extra: 1 }],
    ["no stats", { cards: [], partnerAvatar: null }],
    ["a stat that is not a number", { ...BODY, stats: { ...BODY.stats, mostDrawn: "8" } }],
    ["wins as text", { ...BODY, cards: [{ ...PAIR_CARD, players: [you, { ...you, wins: "5" }] }] }],
    ["a card with nobody else", { ...BODY, cards: [{ ...PAIR_CARD, players: [you] }] }],
    ["a bad partner avatar", { ...BODY, partnerAvatar: 3 }],
  ])("refuses %s", (_label, body) => {
    expect(readScoreBody(body)).toBeNull()
  })
})
