import { describe, expect, it } from "vitest"
import { isQuiet, quietEndsAt } from "../src/schedule/quiet-hours"
import { ist } from "./ist"

describe("D68 quiet hours", () => {
  it("22:59 IST is not quiet, 23:00 is", () => {
    expect(isQuiet(ist("2026-11-27 22:59"))).toBe(false)
    expect(isQuiet(ist("2026-11-27 23:00"))).toBe(true)
  })

  it("07:59 IST is quiet, 08:00 is not", () => {
    expect(isQuiet(ist("2026-11-28 07:59"))).toBe(true)
    expect(isQuiet(ist("2026-11-28 08:00"))).toBe(false)
  })

  it("quiet hours end at the next 08:00 IST, across midnight", () => {
    expect(quietEndsAt(ist("2026-11-27 23:30"))).toBe(ist("2026-11-28 08:00"))
    expect(quietEndsAt(ist("2026-11-28 02:00"))).toBe(ist("2026-11-28 08:00"))
    expect(quietEndsAt(ist("2026-11-28 08:00"))).toBe(ist("2026-11-28 08:00"))
    expect(quietEndsAt(ist("2026-12-31 23:00"))).toBe(ist("2027-01-01 08:00"))
  })
})
