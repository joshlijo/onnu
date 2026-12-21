import { describe, expect, it } from "vitest"
import { block, read } from "./css-text"

const PHONE = "(max-width: 700px)"
const SLIM = '.opponents[data-slim="true"]'
const chipCss = read("src/table/opponent-chip.css")
const chappalCss = read("src/table/chappal-marker.css")
const phoneChip = block(chipCss, PHONE)
const rule = (css: string, selector: string): string => {
  const start = css.indexOf(`${selector} {`)
  return start === -1 ? "" : css.slice(start, css.indexOf("}", start))
}

describe("D250 the phone opponents are slim chips", () => {
  it("leaves the laptop table alone: every rule sits inside the phone query", () => {
    const outside = chipCss.slice(0, chipCss.indexOf(`@media ${PHONE}`))
    expect(outside.replace(/\/\*[\s\S]*?\*\//g, "").trim()).toBe("")
    expect(phoneChip).not.toBe("")
  })

  it("makes each chip 5.4rem wide with 0.4rem between chips", () => {
    expect(rule(phoneChip, `${SLIM} .opponent`)).toMatch(/width:\s*5\.4rem/)
    expect(rule(phoneChip, `${SLIM} .opponent`)).toMatch(/padding:\s*0\.25rem 0\.4rem 0\.2rem/)
    expect(rule(phoneChip, `${SLIM} .opponent`)).toMatch(/border-radius:\s*0\.8rem/)
    expect(rule(phoneChip, SLIM)).toMatch(/gap:\s*0\.4rem/)
  })

  it("drops the card backs and keeps the exact count", () => {
    expect(rule(phoneChip, `${SLIM} .opponent .backs`)).toMatch(/display:\s*none/)
    expect(rule(phoneChip, `${SLIM} .opponent .count`)).toMatch(/background:\s*var\(--ink\)/)
    expect(rule(phoneChip, `${SLIM} .opponent .count`)).toMatch(/border-radius:\s*99px/)
  })

  it("pins the count badge to the avatar's lower-left corner, clear of the name (A66)", () => {
    const cards = rule(phoneChip, `${SLIM} .opponent-cards`)
    expect(cards).toMatch(/position:\s*absolute/)
    expect(cards).toMatch(/top:\s*1\.55rem/)
    expect(cards).toMatch(/left:\s*calc\(50% - 1\.7rem\)/)
    expect(rule(phoneChip, `${SLIM} .opponent`)).toMatch(/position:\s*relative/)
  })

  it("shrinks the avatar and ends a long name in an ellipsis instead of widening the chip", () => {
    expect(rule(phoneChip, `${SLIM} .opponent .avatar-spot svg`)).toMatch(/width:\s*2\.4rem/)
    expect(rule(phoneChip, `${SLIM} .opponent .avatar-spot svg`)).toMatch(/height:\s*2\.4rem/)
    const name = rule(phoneChip, `${SLIM} .opponent-name`)
    expect(name).toMatch(/font-size:\s*0\.8rem/)
    expect(name).toMatch(/overflow:\s*hidden/)
    expect(name).toMatch(/text-overflow:\s*ellipsis/)
  })

  it("stays flat (D18) and wins by order, not by !important", () => {
    expect(chipCss).not.toMatch(/gradient|blur|glow|!important/)
  })
})

describe("D254 the turn marker is smaller on phones", () => {
  it("keeps 2.2rem on the laptop and 1.5rem at 700px or less", () => {
    const base = chappalCss.slice(0, chappalCss.indexOf(`@media ${PHONE}`))
    expect(rule(base, ".chappal-marker")).toMatch(/width:\s*2\.2rem/)
    expect(rule(block(chappalCss, PHONE), ".chappal-marker")).toMatch(/width:\s*1\.5rem/)
  })
})
