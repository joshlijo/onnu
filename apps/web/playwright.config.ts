import { defineConfig, devices } from "@playwright/test"

// D53, D54: Playwright builds the app and runs wrangler dev itself, on 8788 so it never
// clashes with Joshua's dev server on 8787. Local state goes to its own folder, wiped per run.
const PORT = 8788
const ORIGIN = `http://localhost:${String(PORT)}`
const GAME_TIMEOUT_MS = 300_000
const SERVER_START_MS = 120_000
// A stuck click fails within this, naming its step, instead of using up the whole game.
const ACTION_TIMEOUT_MS = 15_000
const E2E_STATE = "../web/.e2e-state"
// The screenshot scripts are run by hand: ONNU_SCENES=1 for the D128 check page's scenes,
// ONNU_TALL=1 for the phone scenes under 2, 4 and 6 players, ONNU_FIT=1 for the A65 phone fit
// under 2 to 6 players. Only the game test runs in `pnpm e2e`.
const handRunSpec =
  process.env["ONNU_SCENES"] === "1"
    ? "scenes.spec.ts"
    : process.env["ONNU_TALL"] === "1"
      ? "tall-check.spec.ts"
      : process.env["ONNU_FIT"] === "1"
        ? "phone-fit.spec.ts"
        : null

export default defineConfig({
  testDir: "e2e",
  testMatch: `**/${handRunSpec ?? "two-player-game.spec.ts"}`,
  timeout: GAME_TIMEOUT_MS,
  fullyParallel: false,
  reporter: "list",
  use: { baseURL: ORIGIN, actionTimeout: ACTION_TIMEOUT_MS, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `rm -rf .e2e-state && pnpm build && pnpm --filter @onnu/server exec wrangler dev --port ${String(PORT)} --persist-to ${E2E_STATE}`,
    url: ORIGIN,
    reuseExistingServer: false,
    timeout: SERVER_START_MS,
  },
})
