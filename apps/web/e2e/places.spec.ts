import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"
import { join as joinPath } from "node:path"
import { PLACE_IDS, placeFor, type PlaceId } from "../src/scene/place-id"
import { skipDeal } from "./play-turn"

// D104: screenshots of every place at every time on a laptop and a phone, looked at by Joshua.
// Not part of `pnpm e2e` (see playwright.config.ts); run by hand:
//   ONNU_PLACES=1 pnpm --filter @onnu/web exec playwright test e2e/places.spec.ts
const OUT_DIR = process.env["PLACES_OUT"] ?? "test-results/places"
const MAX_ROOMS = 80
const ROOM_PATH = /\/r\/([A-Za-z0-9_-]{22})$/
const SETTLE_MS = 300
const TIMES = [
  { name: "dawn", hour: 6 },
  { name: "day", hour: 12 },
  { name: "golden", hour: 17 },
  { name: "night", hour: 21 },
] as const
const SIZES = [
  { name: "laptop", width: 1280, height: 720 },
  { name: "phone", width: 360, height: 740 },
] as const

async function join(page: Page, name: string, avatar: string): Promise<void> {
  await page.getByRole("textbox").fill(name)
  const radio = page.getByRole("radio", { name: avatar })
  await page.locator("label", { has: radio }).click()
  await page.getByTestId("identity-continue").click()
}

type Started = { contexts: BrowserContext[]; page: Page }

// A fresh player makes a room; the room is kept only when it is a place we still need.
async function tryRoom(browser: Browser, needed: Set<PlaceId>): Promise<Started | null> {
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.goto("/")
  await join(page, "Player A", "cat")
  await page.getByTestId("new-room").click()
  await expect(page).toHaveURL(ROOM_PATH)
  const roomId = ROOM_PATH.exec(page.url())?.[1] ?? ""
  const place = placeFor(roomId)
  if (!needed.has(place)) {
    await context.close()
    return null
  }
  needed.delete(place)
  const otherContext = await browser.newContext()
  const other = await otherContext.newPage()
  await other.goto(page.url())
  await join(other, "Player B", "dog")
  await expect(page.getByTestId("seats").getByRole("listitem")).toHaveCount(2)
  await page.getByTestId("start").click()
  await skipDeal(page)
  return { contexts: [context, otherContext], page }
}

test.describe("D104 the places, as screenshots", () => {
  test("every place at every time, on a laptop and a phone", async ({ browser }) => {
    test.setTimeout(600_000)
    mkdirSync(OUT_DIR, { recursive: true })
    const needed = new Set<PlaceId>(PLACE_IDS)
    const tables: Started[] = []
    for (let attempt = 0; attempt < MAX_ROOMS && needed.size > 0; attempt++) {
      const started = await tryRoom(browser, needed)
      if (started !== null) tables.push(started)
    }
    expect(needed.size, "rooms for every place").toBe(0)

    for (const { page } of tables) {
      const roomId = ROOM_PATH.exec(page.url())?.[1] ?? ""
      const place = placeFor(roomId)
      for (const size of SIZES) {
        await page.setViewportSize({ width: size.width, height: size.height })
        for (const time of TIMES) {
          await page.clock.setFixedTime(new Date(2026, 11, 4, time.hour, 30))
          await page.reload()
          await skipDeal(page)
          await expect(page.getByTestId("place")).toHaveAttribute("data-time", time.name)
          await page.waitForTimeout(SETTLE_MS)
          await page.screenshot({
            path: joinPath(OUT_DIR, `${place}-${time.name}-${size.name}.png`),
          })
        }
      }
    }
    for (const { contexts } of tables) {
      for (const context of contexts) await context.close()
    }
  })
})
