import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

// Vitest blanks css imports, so the stylesheets are read as text. happy-dom does no layout, so
// these pin the rules; the sizes themselves were measured in WebKit (A62).
const read = (path: string): string => readFileSync(resolve(process.cwd(), path), "utf8")
const handCss = read("src/table/hand.css")
const tableCss = read("src/table/table.css")
const homeCss = read("src/styles/home.css")

const block = (css: string, query: string): string => {
  const start = css.indexOf(`@media ${query}`)
  if (start === -1) return ""
  const end = css.indexOf("\n}", start)
  return css.slice(start, end)
}

describe("D99 the phone fan stays inside the screen", () => {
  it("pulls the tilted outer cards in from both sides", () => {
    const hand = /\.hand\s*{([^}]*)}/.exec(block(handCss, "(max-width: 700px)"))?.[1] ?? ""
    expect(hand).toMatch(/width:\s*calc\(100% - 1\.75rem\)/)
    expect(hand).toMatch(/margin-inline:\s*auto/)
  })
})

describe("D99 a short phone screen, such as a Safari tab, keeps Draw and Pass on it", () => {
  const short = block(tableCss, "(max-width: 700px) and (max-height: 700px)")

  it("closes up the table's gaps and padding without shrinking anything", () => {
    expect(short).toMatch(/\.table\s*{[^}]*gap:\s*0\.3rem/)
    expect(short).toMatch(/\.table\s*{[^}]*padding-block:\s*0\.5rem 0\.4rem/)
    expect(short).toMatch(/\.table \.hand\s*{[^}]*margin-top:\s*-0\.4rem/)
    expect(short).not.toMatch(/zoom|scale|font-size/)
  })
})

describe("D168 the laptop Home's scene sits beside the games panel", () => {
  const laptop = block(homeCss, "(min-width: 701px)")

  it("ends the scene where the panel begins, at the panel's own width", () => {
    expect(laptop).toMatch(/--panel-width:\s*340px/)
    expect(laptop).toMatch(/\.home > \.place-scene\s*{[^}]*right:\s*var\(--panel-width\)/)
    expect(laptop).toMatch(/\.home-sheet\s*{[^}]*width:\s*var\(--panel-width\)/)
  })

  it("leaves the phone's scene across the whole screen", () => {
    expect(homeCss.slice(0, homeCss.indexOf("@media (min-width: 701px)"))).not.toContain(
      "panel-width"
    )
  })
})
