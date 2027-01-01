import { describe, expect, it } from "vitest"
import { read } from "./css-text"

describe("D287 files that never change are kept", () => {
  it("covers the hashed assets and nothing else", () => {
    const rules = read("public/_headers")
      .split("\n")
      .filter((line) => line.trim() !== "" && !line.startsWith("#"))
    expect(rules).toEqual(["/assets/*", "  Cache-Control: public, max-age=31556952, immutable"])
  })
})
