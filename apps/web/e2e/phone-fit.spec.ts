import { expect, test, type BrowserContext, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"
import { join as joinPath } from "node:path"
import { skipDeal } from "./play-turn"
import { openTable } from "./table-scenes"

// A65, D251: Draw and Pass stay on screen, with no scrolling, at three phone sizes for 2 to 6
// players, and the six-player table still fits a laptop. A shortfall fails a soft check, naming
// the size and the player count; it is written down in the spec, never loosened here. D38 picks the
// first player by chance, so the page measured is always the one whose turn it is: that is the
// tallest table (the "Your turn" pill shows) and the one where Draw and Pass matter. Run by hand:
//   ONNU_FIT=1 pnpm --filter @onnu/web exec playwright test e2e/phone-fit.spec.ts
const OUT_DIR = process.env["FIT_OUT"] ?? "test-results/fit"
const SETTLE_MS = 400
const TIMEOUT_MS = 300_000
const PHONES = [
  { width: 360, height: 640 },
  { width: 390, height: 664 },
  { width: 412, height: 780 },
] as const
const LAPTOP = { width: 1440, height: 900 } as const
const PLAYER_COUNTS = [2, 3, 4, 5, 6] as const
const BUTTONS = ["draw", "pass"] as const

/** The page of the player whose turn it is, with the deal skipped. */
async function pageOnTurn(contexts: BrowserContext[]): Promise<Page> {
  const pages = contexts.flatMap((context) => context.pages())
  const turnCounts = (): Promise<number[]> =>
    Promise.all(pages.map((page) => page.getByTestId("my-turn").count()))
  await expect.poll(async () => (await turnCounts()).some((count) => count > 0)).toBe(true)
  const counts = await turnCounts()
  const page = pages[counts.findIndex((count) => count > 0)]
  if (page === undefined) throw new Error("nobody has the turn")
  await skipDeal(page)
  return page
}

for (const players of PLAYER_COUNTS) {
  test(`D251 Draw and Pass fit with ${String(players)} players`, async ({ browser }) => {
    test.setTimeout(TIMEOUT_MS)
    mkdirSync(OUT_DIR, { recursive: true })
    const { contexts } = await openTable(browser, players)
    const page = await pageOnTurn(contexts)
    const sizes = players === 6 ? [...PHONES, LAPTOP] : PHONES
    for (const { width, height } of sizes) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(SETTLE_MS)
      const size = `${String(width)}x${String(height)}`
      for (const id of BUTTONS) {
        const box = await page.getByTestId(id).boundingBox()
        expect.soft(box, `${id} at ${size}, ${String(players)} players`).not.toBeNull()
        if (box === null) continue
        expect
          .soft(box.y + box.height, `${id} bottom at ${size}, ${String(players)} players`)
          .toBeLessThanOrEqual(height)
      }
      await page.screenshot({
        path: joinPath(OUT_DIR, `${String(players)}p-${size}.png`),
        animations: "disabled",
      })
    }
    for (const context of contexts) await context.close()
  })
}
