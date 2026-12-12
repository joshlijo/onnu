import { fireEvent, render, screen } from "@testing-library/react"
import type { GameStatus, GameSummary, GamesList } from "@onnu/protocol"
import { describe, expect, it, vi } from "vitest"
import type { ApiResult } from "../src/api"
import { WORDS } from "../src/content/words"
import { YourGames } from "../src/screens/your-games"

function games(...statuses: GameStatus[]): GameSummary[] {
  return statuses.map((status, index) => ({
    roomId: `room-${String(index)}`,
    members: [{ id: String(index), name: `Player ${String(index)}`, avatar: "cat" }],
    status,
    turnId: status === "their-turn" ? "b" : null,
    turnName: status === "their-turn" ? "Player B" : null,
  }))
}

function renderGames(list: GameSummary[], onAll?: () => void) {
  return render(
    <YourGames
      load={() => Promise.resolve({ ok: true, value: { games: list } })}
      onRoom={() => undefined}
      onUnknownToken={() => undefined}
      {...(onAll === undefined ? {} : { onAll })}
    />
  )
}

describe("D187 your next game on the phone Home", () => {
  it.each([
    ["one", games("your-turn")],
    ["two", games("your-turn", "lobby")],
  ])("shows %s game(s) in full, with no button", async (_, list) => {
    renderGames(list, () => undefined)
    expect(await screen.findAllByTestId("game-row")).toHaveLength(list.length)
    expect(screen.queryByTestId("all-games")).toBeNull()
  })

  it("from three games shows the first and a button to them all", async () => {
    const onAll = vi.fn()
    renderGames(games("your-turn", "lobby", "their-turn"), onAll)
    const button = await screen.findByTestId("all-games")
    expect(screen.getAllByTestId("game-row")).toHaveLength(1)
    expect(screen.getByTestId("game-row").textContent).toContain("Player 0")
    fireEvent.click(button)
    expect(onAll).toHaveBeenCalledOnce()
  })

  it("counts the games not shown that wait on you", async () => {
    renderGames(games("your-turn", "your-turn", "lobby", "your-turn"), () => undefined)
    expect((await screen.findByTestId("all-games")).textContent).toContain(
      "All 4 games · 2 more your turn"
    )
  })

  it("says only the total when no other game waits on you", async () => {
    renderGames(games("your-turn", "lobby", "their-turn"), () => undefined)
    const button = await screen.findByTestId("all-games")
    expect(button.textContent).toContain("All 3 games")
    expect(button.textContent).not.toContain("your turn")
  })

  it("without a way to the full page, lists every game", async () => {
    renderGames(games("your-turn", "lobby", "their-turn", "watching"))
    expect(await screen.findAllByTestId("game-row")).toHaveLength(4)
    expect(screen.queryByTestId("all-games")).toBeNull()
  })
})

describe("D187 the short list's other states", () => {
  const short = (load: () => Promise<ApiResult<GamesList>>) =>
    render(
      <YourGames
        load={load}
        onRoom={() => undefined}
        onUnknownToken={() => undefined}
        onAll={() => undefined}
      />
    )

  it("counts twenty games and shows one", async () => {
    renderGames(games(...Array.from({ length: 20 }, (): GameStatus => "lobby")), () => undefined)
    expect((await screen.findByTestId("all-games")).textContent).toContain("All 20 games")
    expect(screen.getAllByTestId("game-row")).toHaveLength(1)
  })

  it("shows nothing but the heading while loading", () => {
    short(() => new Promise(() => undefined))
    expect(screen.getByRole("heading")).not.toBeNull()
    expect(screen.queryByTestId("game-row")).toBeNull()
    expect(screen.queryByTestId("all-games")).toBeNull()
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("shows the alert when the load fails", async () => {
    short(() => Promise.resolve({ ok: false, code: "network" }))
    expect(await screen.findByRole("alert")).not.toBeNull()
    expect(screen.queryByTestId("all-games")).toBeNull()
  })

  it("says there are none when there are none", async () => {
    renderGames([], () => undefined)
    expect(await screen.findByText(WORDS.noGames)).not.toBeNull()
  })
})
