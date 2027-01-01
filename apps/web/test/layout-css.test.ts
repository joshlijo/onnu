import { describe, expect, it } from "vitest"
import { block, read } from "./css-text"

// These pin the rules; the sizes themselves were measured in WebKit (A62).
const handCss = read("src/table/hand.css")
const tableCss = read("src/table/table.css")
const pairCss = read("src/table/pair-wild.css")
const homeCss = read("src/styles/home.css")
const resultCss = read("src/table/result.css")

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

describe("D291 the pair line keeps clear of your character", () => {
  it("adds no height on a phone, and stands at the right", () => {
    const line = /\.pair-wild\s*{([^}]*)}/
    expect(line.exec(pairCss)?.[1]).toMatch(/position:\s*absolute/)
    const phone = block(pairCss, "(max-width: 700px)")
    expect(line.exec(phone)?.[1]).toMatch(/right:\s*0\.3rem/)
    expect(phone).not.toContain(":has(.pair-wild)")
  })

  it("stands beside Your turn in a short laptop window, with no gap to push Draw and Pass off", () => {
    const laptop = block(pairCss, "(min-width: 701px) {")
    expect(laptop).toMatch(/\.pair-wild\s*{[^}]*left:\s*calc\(50% \+/)
    expect(laptop).not.toContain("margin-top")
  })

  it("has a gap of its own in a tall laptop window, and slides right of your character", () => {
    const tall = block(pairCss, "(min-width: 701px) and (min-height: 800px)")
    expect(tall).toMatch(/\.hand-seat:has\(\.pair-wild\)\s*{[^}]*margin-top/)
    expect(tall).toMatch(/\.pair-wild\s*{[^}]*left:\s*max\(\s*50%/)
  })
})

describe("D301 a message on the table covers the last-move line and nothing to tap", () => {
  const layer = (css: string, selector: RegExp) =>
    Number(new RegExp(selector.source + /\s*{[^}]*z-index:\s*(\d+)/.source).exec(css)?.[1])
  const message = /\.last-move-spot \.toast/

  it("is placed by the line, not at the bottom of the screen", () => {
    expect(resultCss).toMatch(/\.last-move-spot\s*{[^}]*position:\s*relative/)
    const rule = /\.last-move-spot \.toast\s*{([^}]*)}/.exec(resultCss)?.[1]
    expect(rule).toMatch(/position:\s*absolute/)
    expect(rule).toMatch(/bottom:\s*auto/)
  })

  it("shows over the result card, but under a pop-up and its shade", () => {
    expect(layer(resultCss, message)).toBeGreaterThan(layer(resultCss, /\.result/))
    expect(layer(resultCss, message)).toBeLessThan(layer(tableCss, /\.table-shade/))
    expect(layer(resultCss, message)).toBeLessThan(layer(handCss, /\.picker/))
  })
})
