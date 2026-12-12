import { fireEvent, render, screen } from "@testing-library/react"
import type { Me, Score } from "@onnu/protocol"
import { describe, expect, it, vi } from "vitest"
import type { ApiResult } from "../src/api"
import { SCORE } from "../src/content/score"
import { ScoreTile } from "../src/score/score-tile"
import { GROUP_CARD, PAIR_CARD, scoreOf } from "./score-fixtures"

const ME: Me = { id: "a", name: "Player A", avatar: "cat", pair: null }

type Props = Partial<Parameters<typeof ScoreTile>[0]>

function renderTile(load: () => Promise<ApiResult<Score>>, overrides: Props = {}) {
  return render(
    <ScoreTile
      me={ME}
      load={load}
      onOpen={() => undefined}
      onUnknownToken={() => undefined}
      {...overrides}
    />
  )
}

const show = (score: Score, overrides: Props = {}) =>
  renderTile(() => Promise.resolve({ ok: true, value: score }), overrides)

const tile = () => screen.getByRole("button", { name: new RegExp(SCORE.title) })
const art = () => tile().querySelector(".tile-art")
const note = () => tile().querySelector(".tile-note")?.textContent
const avatars = () => art()?.querySelectorAll(".avatar") ?? []

describe("D216 the Score tile", () => {
  it("shows the score with one other player", async () => {
    show(scoreOf(PAIR_CARD))
    expect(await screen.findByText("with Player B")).not.toBeNull()
    expect(art()?.textContent).toBe("7:5")
  })

  it("speaks the two numbers, which the picture hides (D226)", async () => {
    show(scoreOf(PAIR_CARD))
    expect(await screen.findByRole("button", { name: /7 to 5/ })).not.toBeNull()
  })

  it("speaks your wins for a group (D226)", async () => {
    show(scoreOf(GROUP_CARD))
    expect(await screen.findByRole("button", { name: /4 ?your wins/ })).not.toBeNull()
  })

  it("shows only your wins when a group is on top", async () => {
    show(scoreOf(GROUP_CARD))
    expect(await screen.findByText(SCORE.tileYourWins)).not.toBeNull()
    expect(art()?.textContent).toBe("4")
  })

  it.each([
    ["your partner's avatar", "fox"],
    ["an empty circle with no partner", null],
  ])("with no games shows you beside %s", async (_label, partnerAvatar) => {
    show({ ...scoreOf(), partnerAvatar })
    expect(await screen.findByText(SCORE.tileNone)).not.toBeNull()
    expect(avatars()).toHaveLength(2)
    // The empty circle is the one drawing that is a single shape.
    expect(avatars()[1]?.children.length === 1).toBe(partnerAvatar === null)
  })

  it("never says there are no games before it knows", () => {
    renderTile(() => new Promise(() => undefined))
    expect(note()).toBe(SCORE.tileWaiting)
    expect(avatars()).toHaveLength(2)
  })

  it("says the same when the load fails", async () => {
    const load = vi.fn(() => Promise.resolve({ ok: false, code: "try_again" } as const))
    renderTile(load)
    await vi.waitFor(() => {
      expect(load).toHaveBeenCalled()
    })
    expect(note()).toBe(SCORE.tileWaiting)
  })

  it("opens the Score screen on a tap", () => {
    const onOpen = vi.fn()
    show(scoreOf(), { onOpen })
    fireEvent.click(tile())
    expect(onOpen).toHaveBeenCalledOnce()
  })
})
