import { expect, type Browser, type BrowserContext, type Page } from "@playwright/test"
import { join as joinPath } from "node:path"
import { PLACE_IDS } from "../src/places/place-ids"
import { AVATAR_IDS } from "../src/avatars/avatar-art"
import { skipDeal } from "./play-turn"

// D131: each ported scene under a real two-player table, on the weekday and hour that show it.
const ROOM_PATH = /\/r\/[A-Za-z0-9_-]{22}$/
const SETTLE_MS = 300
// Monday 2026-12-07 is the first day of PLACE_IDS' week.
const MONDAY = 7
const BAND_HOURS: Record<string, number> = { morning: 7, day: 12, evening: 18, night: 23 }
const SIZES = [
  { shape: "wide", width: 1280, height: 720 },
  { shape: "tall", width: 360, height: 740 },
] as const

async function join(page: Page, name: string, avatar: string): Promise<void> {
  await page.getByRole("textbox").fill(name)
  const radio = page.getByRole("radio", { name: avatar })
  await page.locator("label", { has: radio }).click()
  await page.getByTestId("identity-continue").click()
}

/** A started table of `players` (2 to 6); the first player's page is the one photographed. */
export async function openTable(
  browser: Browser,
  players = 2
): Promise<{ contexts: BrowserContext[]; page: Page }> {
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.goto("/")
  await join(page, "Player A", "cat")
  await page.getByTestId("new-room").click()
  await expect(page).toHaveURL(ROOM_PATH)
  const contexts = [context]
  for (let seat = 1; seat < players; seat++) {
    const otherContext = await browser.newContext()
    const other = await otherContext.newPage()
    await other.goto(page.url())
    await join(other, `Player ${String(seat + 1)}`, AVATAR_IDS[seat] ?? "cat")
    contexts.push(otherContext)
  }
  await expect(page.getByTestId("seats").getByRole("listitem")).toHaveCount(players)
  await page.getByTestId("start").click()
  await skipDeal(page)
  return { contexts, page }
}

type Size = { shape: "wide" | "tall"; width: number; height: number }

/** Photographs "place:band" on the table, wide and tall, at that place's weekday and band hour. */
export async function shootOnTable(
  page: Page,
  scene: string,
  outDir: string,
  sizes: readonly Size[] = SIZES,
  tag = ""
): Promise<void> {
  const [place = "", band = ""] = scene.split(":")
  const day = MONDAY + PLACE_IDS.findIndex((id) => id === place)
  await page.clock.setFixedTime(new Date(2026, 11, day, BAND_HOURS[band] ?? 0, 30))
  for (const { shape, width, height } of sizes) {
    await page.setViewportSize({ width, height })
    await page.reload()
    await skipDeal(page)
    const placeScene = page.getByTestId("place-scene")
    await expect(placeScene).toHaveAttribute("data-place", place)
    await expect(placeScene).toHaveAttribute("data-band", band)
    await expect(placeScene).toHaveAttribute("data-shape", shape)
    await expect(placeScene.getByTestId("scene-frame")).toBeAttached()
    await page.waitForTimeout(SETTLE_MS)
    await page.screenshot({
      path: joinPath(outDir, `${place}-${band}-${shape}${tag}.png`),
      animations: "disabled",
    })
  }
}
