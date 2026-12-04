import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

// Vitest blanks css imports, so the stylesheets are read as text.
const css = (file: string): string => readFileSync(resolve(process.cwd(), file), "utf8")

const phoneQuery = (text: string): string | undefined =>
  /@media \(max-width: (\d+px)\)/.exec(text)?.[1]

describe("D105 D23 the phone landmark spot", () => {
  it("starts at the same width as the phone hand and piles", () => {
    const scene = phoneQuery(css("src/scene/scene.css"))
    expect(scene).toBeDefined()
    expect(scene).toBe(phoneQuery(css("src/table/hand.css")))
    expect(scene).toBe(phoneQuery(css("src/table/piles.css")))
  })
})
