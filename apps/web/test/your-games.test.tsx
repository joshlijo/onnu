import { act, fireEvent, render, screen } from "@testing-library/react"
import type { GameSummary, GamesList } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import type { ApiResult } from "../src/api"
import { theirTurn, WORDS } from "../src/content/words"
import { YourGames } from "../src/screens/your-games"

type Loaded = ApiResult<GamesList>

const GAMES: GameSummary[] = [
  {
    roomId: "room-1",
    members: [{ id: "b", name: "Player B", avatar: "cat" }],
    status: "your-turn",
    turnId: "a",
    turnName: "Player A",
  },
  {
    roomId: "room-2",
    members: [
      { id: "b", name: "Player B", avatar: "cat" },
      { id: "c", name: "Player C", avatar: "dog" },
    ],
    status: "their-turn",
    turnId: "c",
    turnName: "Player C",
  },
  { roomId: "room-3", members: [], status: "lobby", turnId: null, turnName: null },
  {
    roomId: "room-4",
    members: [{ id: "b", name: "Player B", avatar: "cat" }],
    status: "watching",
    turnId: "b",
    turnName: "Player B",
  },
]

function ok(games: GameSummary[]): Loaded {
  return { ok: true, value: { games } }
}

// A load whose answers the test hands out one at a time, in any order.
function controlledLoad() {
  const pending: ((result: Loaded) => void)[] = []
  const load = (): Promise<Loaded> =>
    new Promise((resolve) => {
      pending.push(resolve)
    })
  return { load, pending }
}

function renderGames(load: () => Promise<Loaded>) {
  const opened: string[] = []
  const unknown: number[] = []
  const view = render(
    <YourGames
      load={load}
      onRoom={(roomId) => opened.push(roomId)}
      onUnknownToken={() => unknown.push(1)}
    />
  )
  return { opened, unknown, view }
}

function becomeVisible(): void {
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true })
  document.dispatchEvent(new Event("visibilitychange"))
}

describe("D92 your games on Home", () => {
  it("lists each game with avatars, names and status", async () => {
    renderGames(() => Promise.resolve(ok(GAMES)))
    const rows = await screen.findAllByTestId("game-row")
    expect(screen.getByRole("heading", { name: WORDS.yourGames })).toBeTruthy()
    expect(rows.map((row) => row.textContent)).toEqual([
      `Player B${WORDS.yourTurn}`,
      `Player B, Player C${theirTurn("Player C")}`,
      WORDS.waitingToStart,
      `Player B${WORDS.watching}`,
    ])
    expect(rows[1]?.querySelectorAll(".game-row-avatars svg, .game-row-avatars img").length).toBe(2)
  })

  it("with no games shows the neutral line", async () => {
    renderGames(() => Promise.resolve(ok([])))
    expect(await screen.findByText(WORDS.noGames)).toBeTruthy()
    expect(screen.queryAllByTestId("game-row")).toEqual([])
  })

  it("a tap opens the room", async () => {
    const { opened } = renderGames(() => Promise.resolve(ok(GAMES)))
    const rows = await screen.findAllByTestId("game-row")
    const second = rows[1]
    if (second === undefined) throw new Error("no row")
    fireEvent.click(second)
    expect(opened).toEqual(["room-2"])
  })

  it("loads again when the page becomes visible", async () => {
    let calls = 0
    renderGames(() => {
      calls += 1
      return Promise.resolve(ok(GAMES))
    })
    await screen.findAllByTestId("game-row")
    act(() => {
      becomeVisible()
    })
    expect(calls).toBe(2)
  })

  it("stops listening once Home is gone", async () => {
    let calls = 0
    const { view } = renderGames(() => {
      calls += 1
      return Promise.resolve(ok([]))
    })
    await screen.findByText(WORDS.noGames)
    view.unmount()
    becomeVisible()
    expect(calls).toBe(1)
  })

  it("an older load never replaces a newer one", async () => {
    const { load, pending } = controlledLoad()
    renderGames(load)
    act(() => {
      becomeVisible()
    })
    const [first, second] = pending
    if (first === undefined || second === undefined) throw new Error("expected two loads")
    await act(async () => {
      second(ok(GAMES.slice(0, 1)))
      await Promise.resolve()
    })
    await act(async () => {
      first(ok(GAMES))
      await Promise.resolve()
    })
    expect(screen.getAllByTestId("game-row")).toHaveLength(1)
  })

  it("unknown_token goes to the identity screen", async () => {
    const { unknown } = renderGames(() => Promise.resolve({ ok: false, code: "unknown_token" }))
    await act(async () => {
      await Promise.resolve()
    })
    expect(unknown).toEqual([1])
  })

  it("a failed load shows the alert line", async () => {
    renderGames(() => Promise.resolve({ ok: false, code: "try_again" }))
    expect(await screen.findByRole("alert")).toBeTruthy()
    expect(screen.queryAllByTestId("game-row")).toEqual([])
  })
})

describe("D130 Home rows carry no place picture", () => {
  it("shows no place picture on any row", async () => {
    renderGames(() => Promise.resolve(ok(GAMES)))
    const rows = await screen.findAllByTestId("game-row")
    for (const row of rows) {
      expect(row.querySelector(".game-row-place")).toBeNull()
      expect(row.querySelector("[data-testid='place']")).toBeNull()
      expect(row.querySelector("[role='img']")).toBeNull()
    }
  })

  it("keeps block elements out of the row's button", async () => {
    renderGames(() => Promise.resolve(ok(GAMES)))
    const rows = await screen.findAllByTestId("game-row")
    for (const row of rows) expect(row.querySelector("div")).toBeNull()
  })
})

describe("D195 pet names in Your games", () => {
  it("shows the partner by the name you call them", async () => {
    const pair = {
      partnerId: "b",
      partnerName: "Player B",
      youCall: "Pet B",
      theyCall: "Pet A",
      hasNote: false,
    }
    render(
      <YourGames
        load={() => Promise.resolve(ok(GAMES.slice(0, 1)))}
        onRoom={() => undefined}
        onUnknownToken={() => undefined}
        pair={pair}
      />
    )
    expect(await screen.findByText("Pet B")).not.toBeNull()
    expect(screen.queryByText("Player B")).toBeNull()
  })
})
