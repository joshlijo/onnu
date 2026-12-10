import { fireEvent, render, screen, within } from "@testing-library/react"
import type { Pair, Score } from "@onnu/protocol"
import { describe, expect, it, vi } from "vitest"
import type { ApiResult } from "../src/api"
import { SCORE } from "../src/content/score"
import { apiErrorText } from "../src/room/error-text"
import { ScoreScreen } from "../src/screens/score-screen"
import { GROUP_CARD, PAIR_CARD, scoreOf, sixthOfDecember } from "./score-fixtures"

const PAIR: Pair = {
  partnerId: "b",
  partnerName: "Player B",
  youCall: "Pet B",
  theyCall: "Pet A",
  hasNote: false,
}

type Props = Partial<Parameters<typeof ScoreScreen>[0]>

function renderScore(result: ApiResult<Score>, overrides: Props = {}) {
  return render(
    <ScoreScreen
      pair={null}
      load={() => Promise.resolve(result)}
      onBack={() => undefined}
      onUnknownToken={() => undefined}
      {...overrides}
    />
  )
}

const show = (score: Score, overrides: Props = {}) =>
  renderScore({ ok: true, value: score }, overrides)

const firstCard = async (): Promise<HTMLElement> => {
  const [card] = await screen.findAllByTestId("score-card")
  if (card === undefined) throw new Error("no card")
  return card
}

describe("D179 a card for two", () => {
  it("shows who against whom, the wins and both avatars", async () => {
    show(scoreOf(PAIR_CARD))
    const card = await firstCard()
    expect(within(card).getByRole("heading").textContent).toBe("You vs Player B")
    expect(card.textContent).toContain("7 : 5")
    expect(card.querySelectorAll(".avatar")).toHaveLength(2)
  })

  it("says your streak from two in a row", async () => {
    show(scoreOf(PAIR_CARD))
    expect((await firstCard()).textContent).toContain("You have won 3 in a row")
  })

  it("says nothing about a streak of one", async () => {
    show(scoreOf({ ...PAIR_CARD, streak: 1 }))
    expect((await firstCard()).textContent).not.toContain("in a row")
  })

  it.each([
    ["this year", 0, "playing since 6 Dec"],
    ["last year", 1, `playing since 6 Dec ${String(new Date().getFullYear() - 1)}`],
  ])("dates the first game, %s", async (_label, yearsAgo, words) => {
    show(scoreOf({ ...PAIR_CARD, streak: 0, since: sixthOfDecember(yearsAgo) }))
    expect((await firstCard()).querySelector(".score-foot")?.textContent).toBe(words)
  })
})

describe("D215 a card for a group", () => {
  const rows = () => screen.getAllByTestId("score-row").map((row) => row.textContent)

  it("names the others and ranks everyone, you before others on the same wins", async () => {
    show(scoreOf(GROUP_CARD))
    const card = await firstCard()
    expect(within(card).getByRole("heading").textContent).toBe(
      "With Player B, Player C and Player D"
    )
    expect(rows()).toEqual(["Player C6", "You4", "Player D4", "Player B2"])
  })

  it("joins two names with and", async () => {
    show(scoreOf({ ...GROUP_CARD, players: GROUP_CARD.players.slice(0, 3) }))
    expect(within(await firstCard()).getByRole("heading").textContent).toBe(
      "With Player B and Player C"
    )
  })
})

describe("D213 the fun stats", () => {
  it("sit once, right after the first card", async () => {
    show(scoreOf(PAIR_CARD, GROUP_CARD))
    const first = await firstCard()
    const stats = screen.getByTestId("fun-stats")
    expect(first.nextElementSibling).toBe(stats)
    expect(stats.textContent).toBe("12biggest stack8most drawn2times caught")
  })
})

describe("D175 pet names on the Score screen", () => {
  it("calls your partner by the pet name in a heading and in a table", async () => {
    show(scoreOf(PAIR_CARD, GROUP_CARD), { pair: PAIR })
    await firstCard()
    expect(screen.getByRole("heading", { name: "You vs Pet B" })).not.toBeNull()
    expect(screen.getByRole("heading", { name: /^With Pet B,/ })).not.toBeNull()
    expect(screen.getAllByTestId("score-row").map((row) => row.textContent)).toContain("Pet B2")
  })
})

describe("D217 the page's other states", () => {
  it("says how to start when no game is finished", async () => {
    show(scoreOf())
    expect(await screen.findByText(SCORE.empty)).not.toBeNull()
    expect(screen.queryByTestId("fun-stats")).toBeNull()
  })

  it("shows the usual error line when the load fails", async () => {
    renderScore({ ok: false, code: "try_again" })
    expect((await screen.findByRole("alert")).textContent).toBe(apiErrorText("try_again"))
  })

  it("hands an unknown token back to the app", async () => {
    const onUnknownToken = vi.fn()
    renderScore({ ok: false, code: "unknown_token" }, { onUnknownToken })
    await vi.waitFor(() => {
      expect(onUnknownToken).toHaveBeenCalledOnce()
    })
  })

  it("goes back from the header", () => {
    const onBack = vi.fn()
    show(scoreOf(), { onBack })
    fireEvent.click(screen.getByTestId("back"))
    expect(onBack).toHaveBeenCalledOnce()
  })
})
