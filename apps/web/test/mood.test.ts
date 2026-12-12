import { describe, expect, it } from "vitest"
import { moodFor } from "../src/avatars/mood"

describe("D231 the first mood that fits wins", () => {
  const none = { won: false, crying: false, away: false, turn: false }

  it.each([
    [{ ...none }, "waiting"],
    [{ ...none, turn: true }, "eager"],
    [{ ...none, away: true, turn: true }, "asleep"],
    [{ ...none, crying: true, away: true, turn: true }, "crying"],
    [{ won: true, crying: true, away: true, turn: true }, "party"],
  ])("%o gives %s", (facts, mood) => {
    expect(moodFor(facts)).toBe(mood)
  })
})
