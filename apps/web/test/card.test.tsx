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
  const neraiya: CardData = { id: "neraiya-1", kind: "neraiya" }

  function nameText(card: CardData): SVGTextElement | undefined {
    const texts = [...renderCard(card).querySelectorAll("text")]
    return texts.find((text) => text.textContent === cardLabel(card))
  }

  it("is labelled with its word from the words file", () => {
    expect(cardLabel(unmaiya)).toBe(WORDS.unmaiyaName)
  })

  it("shows a face and both corner symbols", () => {
    const container = renderCard(unmaiya)
    expect(container.querySelectorAll("[data-testid='corner-symbol']").length).toBe(2)
    expect(container.querySelector("svg svg[aria-hidden='true']")).not.toBeNull()
  })

  it("sets only its own name at 10.5", () => {
    expect(nameText(unmaiya)?.getAttribute("font-size")).toBe("10.5")
    expect(nameText(neraiya)?.getAttribute("font-size")).toBe("12")
  })

  it("keeps every other pill exactly as before", () => {
    const pillWidth = (card: CardData): number =>
      Number(
        [...renderCard(card).querySelectorAll("rect")]
          .find(
            (rect) =>
              rect.getAttribute("fill") === "#ffffff" && Number(rect.getAttribute("y")) > 100
          )
          ?.getAttribute("width")
      )
    expect(pillWidth(neraiya)).toBeCloseTo(60.8, 1)
    expect(pillWidth(unmaiya)).toBeCloseTo(64.4, 1)
  })
})
