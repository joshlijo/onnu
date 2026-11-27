import { describe, expect, it } from "vitest"
import { DEFAULT_ROOM_RULES } from "../src/cards"
import { parseRoomRules } from "../src/parse-rules"

describe("D11 room rules from untrusted JSON", () => {
  it("accepts the default rules", () => {
    expect(parseRoomRules(JSON.parse(JSON.stringify(DEFAULT_ROOM_RULES)))).toEqual(
      DEFAULT_ROOM_RULES
    )
  })

  it("accepts a catch penalty of 2 with stacking and signature cards off", () => {
    const rules = { stacking: false, catchPenalty: 2, signatureCards: false }
    expect(parseRoomRules(rules)).toEqual(rules)
  })

  it.each([
    ["a catch penalty of 0", { ...DEFAULT_ROOM_RULES, catchPenalty: 0 }],
    ["a catch penalty as text", { ...DEFAULT_ROOM_RULES, catchPenalty: "4" }],
    ["a missing key", { stacking: true, catchPenalty: 4 }],
    ["an extra key", { ...DEFAULT_ROOM_RULES, timer: 30 }],
    ["stacking as text", { ...DEFAULT_ROOM_RULES, stacking: "yes" }],
    ["null", null],
    ["an array", [true, 4, true]],
  ])("rejects %s", (_label, input) => {
    expect(parseRoomRules(input)).toBeNull()
  })
})
