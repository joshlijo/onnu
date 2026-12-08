import { expect, test, type Page } from "@playwright/test"
import { mkdirSync } from "node:fs"
import { join as joinPath } from "node:path"
import { openTable, shootOnTable } from "./table-scenes"

// D128, D131: every ported scene from the check page, wide on a laptop and tall on a phone, the
// movers stopped, for Claude to look at beside its mockup before Joshua sees the set. Not part
// of `pnpm e2e` (see playwright.config.ts); run by hand:
//   ONNU_SCENES=1 pnpm --filter @onnu/web exec playwright test e2e/scenes.spec.ts
const OUT_DIR = process.env["SCENES_OUT"] ?? "test-results/scenes"
const SETTLE_MS = 300
// The check page fills its scene list only after its 10-second count (D128).
const LIST_WAIT_MS = 20_000
const SIZES = [
  { shape: "wide", width: 1280, height: 720 },
  { shape: "tall", width: 360, height: 740 },
] as const

/** The check page's own list of ported scenes, as "place:band". */
async function portedScenes(page: Page): Promise<string[]> {
  await page.goto("/scenes")
  const options = page.locator(".scene-check-panel select").first().locator("option")
  await expect(options.first()).toBeAttached({ timeout: LIST_WAIT_MS })
  return options.evaluateAll((list) => list.map((option) => option.getAttribute("value") ?? ""))
}

test.describe("D128 D131 the ported scenes, as screenshots", () => {
  test("every ported scene, wide and tall", async ({ page }) => {
    test.setTimeout(300_000)
    mkdirSync(OUT_DIR, { recursive: true })
    const scenes = await portedScenes(page)
    expect(scenes.length).toBeGreaterThan(0)
    for (const scene of scenes) {
      const [place = "", band = ""] = scene.split(":")
      for (const { shape, width, height } of SIZES) {
        await page.setViewportSize({ width, height })
        await page.goto(`/scenes?${new URLSearchParams({ place, band, shape }).toString()}`)
        await expect(page.getByTestId("scene-frame")).toBeAttached()
        await page.addStyleTag({ content: ".scene-check-panel { display: none; }" })
        await page.waitForTimeout(SETTLE_MS)
        await page.screenshot({
          path: joinPath(OUT_DIR, `${place}-${band}-${shape}.png`),
          animations: "disabled",
        })
      }
    }
  })

  test("every ported scene under a two-player table, wide and tall", async ({ browser }) => {
    test.setTimeout(600_000)
    const tableDir = joinPath(OUT_DIR, "table")
    mkdirSync(tableDir, { recursive: true })
    const { contexts, page } = await openTable(browser)
    const scenes = await portedScenes(await page.context().newPage())
    for (const scene of scenes) await shootOnTable(page, scene, tableDir)
    for (const context of contexts) await context.close()
  })
})
