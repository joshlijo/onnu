import { expect, test, type Page } from "@playwright/test"
import { SCORE } from "../src/content/score"
import { WORDS } from "../src/content/words"
import { playTurn, skipDeal, type TurnResult } from "./play-turn"

// D54: a random deal always ends (a win or the D40 dead game); 800 moves is far above a
// two-player game's length, so hitting it means the game is stuck.
const MAX_MOVES = 800
const POLL_MS = 50
const ROOM_PATH = /\/r\/[A-Za-z0-9_-]{22}$/

async function join(page: Page, name: string, avatar: string): Promise<void> {
  await page.getByRole("textbox").fill(name)
  // The radio is hidden under its drawing, as on the identity screen; a player taps the label.
  const radio = page.getByRole("radio", { name: avatar })
  await page.locator("label", { has: radio }).click()
  await expect(radio).toBeChecked()
  await page.getByTestId("identity-continue").click()
}

async function isFinished(page: Page): Promise<boolean> {
  return page.getByTestId("result").isVisible()
}

// The page whose turn it is, or null once both show the result.
async function nextTurn(pages: Page[]): Promise<Page | null> {
  for (;;) {
    const finished = await Promise.all(pages.map(isFinished))
    if (finished.every(Boolean)) return null
    for (const page of pages) {
      if (await page.getByTestId("my-turn").isVisible()) return page
    }
    await pages[0]?.waitForTimeout(POLL_MS)
  }
}

async function turnState(page: Page): Promise<string> {
  const seq = await page.getByTestId("table").getAttribute("data-seq")
  const lastMove = await page
    .getByTestId("last-move")
    .textContent()
    .catch(() => "")
  return `seq ${String(seq)}, last move "${String(lastMove)}"`
}

// D180: the finished game is on A's Score screen. A second page, so the table stays open.
async function checkScore(table: Page, winnerA: string | null): Promise<void> {
  const page = await table.context().newPage()
  await page.goto("/me/score")
  if (winnerA === null) {
    await expect(page.getByText(SCORE.empty)).toBeVisible()
  } else {
    const card = page.getByTestId("score-card")
    await expect(card).toHaveCount(1)
    await expect(card).toContainText(SCORE.versus("Player B"))
    await expect(card).toContainText(winnerA === WORDS.youWin ? "1 : 0" : "0 : 1")
    await expect(page.getByTestId("fun-stats")).toBeVisible()
  }
  await page.close()
}

test.describe("D30 two-player game", () => {
  test("two browsers play a full game to a result and agree on it", async ({ browser }) => {
    const pageA = await (await browser.newContext()).newPage()
    const pageB = await (await browser.newContext()).newPage()

    await pageA.goto("/")
    await join(pageA, "Player A", "cat")
    await pageA.getByTestId("new-room").click()
    await expect(pageA).toHaveURL(ROOM_PATH)
    const roomUrl = pageA.url()

    await pageB.goto(roomUrl)
    await join(pageB, "Player B", "dog")
    await expect(pageA.getByTestId("seats").getByRole("listitem")).toHaveCount(2)
    await pageA.getByTestId("start").click()
    await skipDeal(pageA)
    await skipDeal(pageB)
    // D121: the real table draws the day's real place chunk. Unit tests give the table an empty
    // loader map, and a failed chunk is hidden by design, so only this run can see it go wrong.
    for (const page of [pageA, pageB]) {
      await expect(page.getByTestId("place-scene").getByTestId("scene-frame")).toBeAttached()
    }

    const counts: Record<TurnResult, number> = { played: 0, drew: 0, took: 0, none: 0 }
    let moves = 0
    for (; moves < MAX_MOVES; moves++) {
      const page = await nextTurn([pageA, pageB])
      if (page === null) break
      counts[await playTurn(page)] += 1
    }
    const stuck = `stuck after ${String(MAX_MOVES)} moves: A ${await turnState(pageA)}; B ${await turnState(pageB)}`
    expect(moves, stuck).toBeLessThan(MAX_MOVES)
    expect(counts.played).toBeGreaterThan(0)
    test.info().annotations.push({
      type: "moves",
      description: `${String(moves)} turns: ${JSON.stringify(counts)}`,
    })

    const rowsA = await pageA.getByTestId("wins").allTextContents()
    const rowsB = await pageB.getByTestId("wins").allTextContents()
    expect(rowsA).toEqual(rowsB)
    const winnerA = await pageA
      .getByTestId("winner")
      .textContent()
      .catch(() => null)
    const winnerB = await pageB
      .getByTestId("winner")
      .textContent()
      .catch(() => null)
    // Each page names itself as the winner in its own words, so the two lines mirror.
    const agreed =
      (winnerA === null && winnerB === null) ||
      (winnerA === WORDS.youWin && winnerB === `Player A ${WORDS.wins}`) ||
      (winnerB === WORDS.youWin && winnerA === `Player B ${WORDS.wins}`)
    expect(agreed, `A: ${String(winnerA)}; B: ${String(winnerB)}`).toBe(true)
    // D162: a finished game with a winner is the room's first win, so exactly one row reads 1.
    if (winnerA !== null) expect(rowsA.filter((row) => row.endsWith("1"))).toHaveLength(1)

    await checkScore(pageA, winnerA)

    await pageA.getByTestId("rematch").click()
    await expect(pageA.getByTestId("result")).toBeHidden()
    await expect(pageB.getByTestId("result")).toBeHidden()
    // The result goes in the same render that starts the rematch's deal; the hand shows after it.
    await skipDeal(pageA)
    await skipDeal(pageB)
    await expect(pageA.getByTestId("hand")).toBeVisible()
    await expect(pageB.getByTestId("hand")).toBeVisible()
  })
})
