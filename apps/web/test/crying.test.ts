import type { GameEvent } from "@onnu/protocol"
import { describe, expect, it } from "vitest"
import { criesNow } from "../src/table/crying"
import { RED_5 } from "./frames"

const challenged = (bluff: boolean, count: number): GameEvent => ({
  kind: "challenged",
  by: "a",
  target: "b",
  bluff,
  card: RED_5,
  colour: "red",
  count,
  called: false,
})

describe("D231 crying after a forced draw", () => {
  const cases: [string, GameEvent | null, string | null][] = [
    ["a stack of four", { kind: "took-stack", by: "a", count: 4 }, "a"],
    ["a forced take of six", { kind: "took", by: "b", reason: "konjo", count: 6 }, "b"],
    ["a stack of two", { kind: "took-stack", by: "a", count: 2 }, null],
    ["a forced take of two", { kind: "took", by: "b", reason: "konjo", count: 2 }, null],
    ["a catch of four", { kind: "caught", by: "a", target: "b", count: 4 }, "b"],
    ["a catch of two", { kind: "caught", by: "a", target: "b", count: 2 }, null],
    ["a bluff found out", challenged(true, 4), "b"],
    ["a lost challenge", challenged(false, 8), "a"],
    ["a chosen draw", { kind: "drew", by: "a", count: 9 }, null],
    ["a pass", { kind: "passed", by: "a" }, null],
    ["a deal", { kind: "dealt", firstPlayerId: "a" }, null],
    ["a call", { kind: "called-onnu", by: "a" }, null],
    ["no event", null, null],
  ]

  it.each(cases)("after %s", (_name, event, crier) => {
    expect(criesNow(event)).toBe(crier)
  })
})
