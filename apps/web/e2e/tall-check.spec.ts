import { test } from "@playwright/test"
import { mkdirSync } from "node:fs"
import { join as joinPath } from "node:path"
import { openTable, shootOnTable } from "./table-scenes"

// A35 Q24, Q25: the phone's tall scenes under the real table with 2, 4 and 6 players, and at the
// three phone sizes, for Claude to look at. Run by hand:
//   ONNU_TALL=1 pnpm --filter @onnu/web exec playwright test e2e/tall-check.spec.ts
const OUT_DIR = process.env["SCENES_OUT"] ?? "test-results/tall"
const SCENES = [
  "filter-coffee:morning",
  "filter-coffee:day",
  "filter-coffee:evening",
  "filter-coffee:night",
  "bar:morning",
  "bar:day",
  "bar:evening",
  "bar:night",
  "beach:morning",
  "beach:day",
  "beach:evening",
  "beach:night",
  "metro:morning",
  "metro:day",
  "metro:evening",
  "metro:night",
  "big-temple:morning",
  "big-temple:day",
  "big-temple:evening",
  "big-temple:night",
  "tea-hills:morning",
  "tea-hills:day",
  "tea-hills:evening",
  "tea-hills:night",
  "procession:morning",
  "procession:day",
  "procession:evening",
  "procession:night",
] as const
const SIZES = [
  { shape: "tall", width: 360, height: 640 },
  { shape: "tall", width: 360, height: 740 },
  { shape: "tall", width: 412, height: 915 },
] as const
const PLAYER_COUNTS = [2, 4, 6] as const
const TIMEOUT_MS = 900_000

test("every tall scene under 2, 4 and 6 players at the three phone sizes", async ({ browser }) => {
  test.setTimeout(TIMEOUT_MS)
  mkdirSync(OUT_DIR, { recursive: true })
  for (const players of PLAYER_COUNTS) {
    const { contexts, page } = await openTable(browser, players)
    for (const scene of SCENES) {
      for (const size of SIZES) {
        const tag = `-${String(players)}p-${String(size.width)}x${String(size.height)}`
        await shootOnTable(page, scene, joinPath(OUT_DIR), [size], tag)
      }
    }
    for (const context of contexts) await context.close()
  }
})
