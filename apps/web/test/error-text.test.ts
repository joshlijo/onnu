import { describe, expect, it } from "vitest"
import { ERROR_TEXT, errorText } from "../src/room/error-text"

describe("D49 error text", () => {
  it("has a non-empty line for every code", () => {
    for (const [code, line] of Object.entries(ERROR_TEXT)) {
      expect(line.trim(), code).not.toBe("")
    }
  })

  it("says it is not your turn in plain English", () => {
    expect(errorText("not_your_turn")).toBe("It's not your turn yet")
  })

  it("D267 says what Unmaiya? answers", () => {
    expect(errorText("unmaiya_not_now")).toBe("That card only answers a Neraiya")
  })
})
