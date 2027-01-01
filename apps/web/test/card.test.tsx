import { render, screen } from "@testing-library/react"
import { DEFAULT_ROOM_RULES, buildDeck, isWild, type Card as CardData } from "@onnu/rules"
import { describe, expect, it } from "vitest"
import { Card } from "../src/cards/card"
import { CardBack } from "../src/cards/card-back"
import { cardLabel } from "../src/cards/card-label"
import { WORDS } from "../src/content/words"

const DECK = buildDeck(DEFAULT_ROOM_RULES)

function renderCard(card: CardData): HTMLElement {
  return render(<Card card={card} size="hand" />).container
}

describe("D18 D19 card art", () => {
  it("labels cards in plain words", () => {
    expect(cardLabel({ id: "red-5-1", kind: "number", colour: "red", value: 5 })).toBe("Red 5")
    expect(cardLabel({ id: "blue-poda-1", kind: "poda", colour: "blue" })).toBe("Blue Poda")
    expect(cardLabel({ id: "neraiya-1", kind: "neraiya" })).toBe("Neraiya")
    expect(cardLabel({ id: "addi-venuma-1", kind: "addi-venuma" })).toBe("Addi venuma")
  })

  it("every card in the deck renders with a label", () => {
    for (const card of DECK) {
      const { unmount } = render(<Card card={card} size="hand" />)
      expect(screen.getByRole("img").getAttribute("aria-label")).toBe(cardLabel(card))
      unmount()
    }
  })

  it("a number card shows its colour's doodle", () => {
    for (const card of DECK) {
      if (card.kind !== "number") continue
      const container = renderCard(card)
      const doodles = container.querySelectorAll("[data-doodle]")
      expect(doodles.length).toBeGreaterThan(0)
      for (const doodle of doodles) expect(doodle.getAttribute("data-doodle")).toBe(card.colour)
      container.remove()
    }
  })

  it("every power card shows its corner symbol", () => {
    for (const card of DECK) {
      if (card.kind === "number") continue
      const container = renderCard(card)
      expect(container.querySelectorAll("[data-testid='corner-symbol']").length).toBe(2)
      container.remove()
    }
  })

  it("wild cards are trimmed in burnt orange and coloured cards in their colour", () => {
    for (const card of DECK) {
      const container = renderCard(card)
      const svg = container.querySelector("svg")
      const tokens = svg?.getAttribute("class") ?? ""
      expect(tokens).toContain(isWild(card) ? "k-wild" : `k-${card.colour}`)
      container.remove()
    }
  })

  it("no card uses a gradient", () => {
    const { container } = render(
      <>
        {DECK.map((card) => (
          <Card key={card.id} card={card} size="small" />
        ))}
        <CardBack />
      </>
    )
    expect(container.innerHTML).not.toMatch(/gradient/i)
    expect(container.innerHTML).not.toMatch(/filter/i)
  })

  it("a small back is plain, with no clipped words", () => {
    const { container } = render(<CardBack size="small" />)
    expect(container.textContent).toBe("")
  })

  it("the card back says Onnu with its Tamil name", () => {
    const { container } = render(<CardBack />)
    expect(container.textContent).toContain("Onnu")
    expect(container.textContent).toContain("ஒன்று")
  })
})

describe("D158 Unmaiya? card", () => {
  const unmaiya: CardData = { id: "unmaiya-1", kind: "unmaiya" }

  it("is labelled with its word from the words file", () => {
    expect(cardLabel(unmaiya)).toBe(WORDS.unmaiyaName)
  })

  it("shows a face and both corner symbols", () => {
    const container = renderCard(unmaiya)
    expect(container.querySelectorAll("[data-testid='corner-symbol']").length).toBe(2)
    expect(container.querySelector("svg svg[aria-hidden='true']")).not.toBeNull()
  })
})

describe("D182 one name box", () => {
  it("every power card has the same box and letter size", () => {
    for (const card of DECK) {
      if (card.kind === "number") continue
      const container = renderCard(card)
      const box = container.querySelector("[data-testid='name-box']")
      expect(["x", "y", "width", "height"].map((name) => box?.getAttribute(name))).toEqual([
        "13",
        "100",
        "74",
        "19",
      ])
      const label = [...container.querySelectorAll("text")].find(
        (text) => text.getAttribute("y") === "113.2"
      )
      expect(label?.getAttribute("font-size")).toBe("10.5")
      container.remove()
    }
  })
})

describe("D183 even corner symbols", () => {
  const symbolOf = (card: CardData): Element | null =>
    renderCard(card).querySelector("[data-testid='corner-symbol']")

  it("corner symbols sit 7 in from their corners", () => {
    const symbol = renderCard({ id: "neraiya-1", kind: "neraiya" }).querySelector(
      "[data-testid='corner-symbol']"
    )
    expect([symbol?.getAttribute("x"), symbol?.getAttribute("y")]).toEqual(["7", "7"])
  })

  it("Rainbow da shows a tiny rainbow, not dots", () => {
    const symbol = symbolOf({ id: "rainbow-da-1", kind: "rainbow-da" })
    expect(symbol?.querySelectorAll("circle").length).toBe(0)
    expect(symbol?.querySelectorAll("path").length).toBe(4)
  })

  it("lined symbols paint the same line weight", () => {
    const painted = (card: CardData): number => {
      const group = symbolOf(card)?.querySelector("g")
      const scale = Number(/scale\(([\d.]+)\)/.exec(group?.getAttribute("transform") ?? "")?.[1])
      const width = group?.querySelector("[stroke-width]")?.getAttribute("stroke-width")
      return Number(width) * scale
    }
    const lined: readonly CardData[] = [
      { id: "red-poda-1", kind: "poda", colour: "red" },
      { id: "red-thirumbu-1", kind: "thirumbu", colour: "red" },
      { id: "red-konjo-1", kind: "konjo", colour: "red" },
      { id: "neraiya-1", kind: "neraiya" },
      { id: "kovam-1", kind: "kovam" },
      { id: "addi-venuma-1", kind: "addi-venuma" },
      { id: "unmaiya-1", kind: "unmaiya" },
    ]
    for (const card of lined) expect(painted(card), card.kind).toBeCloseTo(2.9, 1)
  })
})

describe("D276 the bandit's size", () => {
  it("has a head as big as Poda's", () => {
    const poda = renderCard({ id: "red-poda-1", kind: "poda", colour: "red" })
    expect(poda.querySelector("circle[r='27']")).not.toBeNull()
    const bandit = renderCard({ id: "swap-1", kind: "swap" })
    expect(bandit.querySelector("circle[r='27']")).not.toBeNull()
  })
})

describe("the bandit's eyes in the mask", () => {
  type Curve = { left: number; right: number; edgeY: number; middleY: number }

  // The height of a quadratic curve at `x`, for a curve that is the same on both sides.
  function curveAt(x: number, { left, right, edgeY, middleY }: Curve): number {
    const t = (x - left) / (right - left)
    return edgeY * ((1 - t) ** 2 + t ** 2) + middleY * 2 * t * (1 - t)
  }

  function numbersIn(path: Element | null): number[] {
    return (path?.getAttribute("d")?.match(/-?[\d.]+/g) ?? []).map(Number)
  }

  // How much mask shows above and below something from `top` to `bottom` at `x`.
  function maskAround(mask: Element | null, x: number, top: number, bottom: number) {
    const [topLeft = 0, topY = 0, , topMid = 0, topRight = 0, , ...low] = numbersIn(mask)
    const [lowRight = 0, lowY = 0, , lowMid = 0, lowLeft = 0] = low
    const upper = { left: topLeft, right: topRight, edgeY: topY, middleY: topMid }
    const lower = { left: lowLeft, right: lowRight, edgeY: lowY, middleY: lowMid }
    return { above: top - curveAt(x, upper), below: curveAt(x, lower) - bottom }
  }

  function faceMask(bandit: Element): Element | null {
    return bandit.querySelector("circle[r='27'] + path")
  }

  it("keeps the open eye inside the mask, clear of its edges (D277)", () => {
    const bandit = renderCard({ id: "swap-1", kind: "swap" })
    const eye = bandit.querySelector("circle[r='27'] ~ ellipse")
    const [cx = 0, cy = 0, ry = 0] = ["cx", "cy", "ry"].map((name) =>
      Number(eye?.getAttribute(name))
    )
    const { above, below } = maskAround(faceMask(bandit), cx, cy - ry, cy + ry)
    expect(above).toBeGreaterThan(1.5)
    expect(below).toBeGreaterThan(1.5)
  })

  it("leaves white showing on the far side of the pupil (D278)", () => {
    const bandit = renderCard({ id: "swap-1", kind: "swap" })
    const eye = bandit.querySelector("circle[r='27'] ~ ellipse")
    const pupil = bandit.querySelector("circle[r='27'] ~ ellipse + circle")
    const eyeEdge = Number(eye?.getAttribute("cx")) + Number(eye?.getAttribute("rx"))
    const pupilEdge = Number(pupil?.getAttribute("cx")) + Number(pupil?.getAttribute("r"))
    expect(eyeEdge - pupilEdge).toBeGreaterThan(1)
  })

  it("centres the wink in the mask (D278)", () => {
    const bandit = renderCard({ id: "swap-1", kind: "swap" })
    const pupil = bandit.querySelector("circle[r='27'] ~ ellipse + circle")
    const wink = pupil?.nextElementSibling ?? null
    const [startX = 0, startY = 0, , bend = 0, width = 0] = numbersIn(wink)
    const halfLine = Number(wink?.getAttribute("stroke-width")) / 2
    const { above, below } = maskAround(
      faceMask(bandit),
      startX + width / 2,
      startY + bend / 2 - halfLine,
      startY + halfLine
    )
    expect(wink?.tagName).toBe("path")
    expect(Math.abs(above - below)).toBeLessThan(0.5)
  })

  it("centres both eyes in the corner masks (D280)", () => {
    const card = renderCard({ id: "swap-1", kind: "swap" })
    const eyes = [...card.querySelectorAll("[data-testid='corner-symbol'] ellipse")]
    expect(eyes.length).toBe(4)
    for (const eye of eyes) {
      const [cx = 0, cy = 0, ry = 0] = ["cx", "cy", "ry"].map((name) =>
        Number(eye.getAttribute(name))
      )
      const mask = eye.parentElement?.querySelector("path") ?? null
      const { above, below } = maskAround(mask, cx, cy - ry, cy + ry)
      expect(above).toBeGreaterThan(1)
      expect(Math.abs(above - below)).toBeLessThan(0.1)
    }
  })
})

describe("D203 the wild Kovam face", () => {
  it("is red-faced", () => {
    const card = renderCard({ id: "kovam-1", kind: "kovam" })
    expect(card.querySelector("circle[r='28']")?.getAttribute("fill")).toBe("#ff8a70")
  })
})

describe("D269 D270 D271 the swap card", () => {
  it("draws the bandit with the mask corner on both corners and its name", () => {
    const container = render(<Card card={{ id: "swap-1", kind: "swap" }} size="hand" />).container
    expect(container.querySelector("[data-testid='bandit']")).not.toBeNull()
    const corners = container.querySelectorAll("[data-testid='corner-symbol']")
    expect(corners.length).toBe(2)
    for (const corner of corners) {
      const eyes = [...corner.querySelectorAll("ellipse")]
      expect(eyes.map((eye) => eye.getAttribute("fill"))).toEqual(["#ffffff", "#ffffff"])
    }
    const name = [...container.querySelectorAll("text")].map((text) => text.textContent)
    expect(name).toEqual([WORDS.swapName])
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(WORDS.swapName)
  })
})
