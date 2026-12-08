import { cleanup } from "@testing-library/react"
import { afterEach, vi } from "vitest"

// Vitest runs without globals, so Testing Library cannot clean up between tests by itself.
afterEach(() => {
  cleanup()
  window.localStorage.clear()
  window.history.replaceState(null, "", "/")
})

// The table shows today's place (D121), so a table test that reads the real clock would load that
// day's art on any weekday whose place is drawn, and pass or fail with the calendar (found 8 Dec
// 2026, a Tuesday, when the Big Temple was drawn). Table tests get a place that draws nothing; the
// scene tests ask `loadPlace` for the art itself.
vi.mock("../src/places/load-place", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/places/load-place")>()),
  PLACE_LOADERS: {},
}))
