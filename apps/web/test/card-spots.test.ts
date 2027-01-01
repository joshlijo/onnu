import { afterEach, describe, expect, it } from "vitest"
import { cardSpot, sizesBetween } from "../src/table/card-spots"

afterEach(() => {
  document.body.innerHTML = ""
})

describe("D295 a flying card's size", () => {
  it("is drawn at the larger size, so it is never blown up", () => {
    expect(sizesBetween(86, 82)).toEqual({ width: 86, start: 1, end: 82 / 86 })
    expect(sizesBetween(30, 82)).toEqual({ width: 82, start: 30 / 82, end: 1 })
  })

  it("keeps one size when only one end has a card", () => {
    expect(sizesBetween(null, 82)).toEqual({ width: 82, start: 1, end: 1 })
    expect(sizesBetween(86, null)).toEqual({ width: 86, start: 1, end: 1 })
  })

  it("leaves the stylesheet's size when neither end has one", () => {
    expect(sizesBetween(null, null)).toEqual({ width: null, start: 1, end: 1 })
  })

  it("reads the width and tilt of the card standing there", () => {
    document.body.innerHTML = `<button class="hand-card" data-card-id="c" style="rotate: -6deg">
      <svg class="card" style="width: 82px"></svg></button>`
    expect(cardSpot('[data-card-id="c"]')).toMatchObject({ width: 82, tilt: -6 })
  })

  it("aims at the deck itself, not the deck with its count under it", () => {
    document.body.innerHTML = `<div data-anchor="deck"><div class="deck"></div><p>9 left</p></div>`
    const deck = document.querySelector(".deck")
    if (deck !== null) deck.getBoundingClientRect = () => new DOMRect(10, 20, 80, 120)
    expect(cardSpot('[data-anchor="deck"]')).toMatchObject({ x: 50, y: 80 })
  })

  it("aims at the player's box when a phone hides the row of backs", () => {
    document.body.innerHTML = `<div data-anchor="seat-b"><span class="backs"></span></div>`
    const box = document.querySelector("[data-anchor]")
    if (box !== null) box.getBoundingClientRect = () => new DOMRect(100, 30, 98, 48)
    expect(cardSpot('[data-anchor="seat-b"]')).toMatchObject({ x: 149, y: 54 })
  })

  it("is null with no such place", () => {
    expect(cardSpot('[data-anchor="hand"]')).toBeNull()
  })
})
