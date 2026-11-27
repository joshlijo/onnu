import { describe, expect, it } from "vitest"
import { DAY_START_HOUR, NIGHT_START_HOUR, timeOfDay } from "../src/scene/time-of-day"

describe("D22 D59 time of day", () => {
  it("06:00 to 17:59 is day", () => {
    expect(DAY_START_HOUR).toBe(6)
    expect(timeOfDay(6)).toBe("day")
    expect(timeOfDay(12)).toBe("day")
    expect(timeOfDay(17)).toBe("day")
  })

  it("18:00 to 05:59 is night", () => {
    expect(NIGHT_START_HOUR).toBe(18)
    expect(timeOfDay(18)).toBe("night")
    expect(timeOfDay(23)).toBe("night")
    expect(timeOfDay(0)).toBe("night")
    expect(timeOfDay(5)).toBe("night")
  })
})
