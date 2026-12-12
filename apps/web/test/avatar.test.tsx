import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Avatar } from "../src/avatars/avatar"
import { AVATAR_IDS } from "../src/avatars/avatar-art"

describe("D228 D229 painted characters", () => {
  it.each(AVATAR_IDS)("draws %s on its own disc with no live filter", (id) => {
    const { container } = render(<Avatar id={id} size={44} />)
    const art = container.querySelector("svg.avatar")
    expect(art?.getAttribute("data-avatar")).toBe(id)
    expect(art?.querySelector('[data-part="disc"]')).not.toBeNull()
    expect(container.querySelector("filter")).toBeNull()
  })

  it("gives no two animals the same resting face", () => {
    const faces = AVATAR_IDS.map((id) => {
      const { container } = render(<Avatar id={id} size={44} />)
      return container.querySelector('[data-part="face"]')?.innerHTML ?? ""
    })
    expect(new Set(faces).size).toBe(AVATAR_IDS.length)
    expect(faces).not.toContain("")
  })

  it("draws an unknown id as one plain circle", () => {
    const { container } = render(<Avatar id="newt" size={44} />)
    expect(container.querySelector("svg.avatar")?.children).toHaveLength(1)
  })

  it("gives two of the same animal different clip ids", () => {
    const { container } = render(
      <>
        <Avatar id="cat" size={44} />
        <Avatar id="cat" size={44} />
      </>
    )
    const ids = [...container.querySelectorAll("clipPath")].map((clip) => clip.id)
    expect(new Set(ids).size).toBe(2)
  })
})

const MOODS = ["waiting", "eager", "crying", "asleep", "party"] as const

function drawn(id: string, mood: (typeof MOODS)[number]): HTMLElement {
  return render(<Avatar id={id} size={44} mood={mood} />).container
}

describe("D230 the five moods", () => {
  it.each(AVATAR_IDS)("gives %s a different face in every mood", (id) => {
    const faces = MOODS.map(
      (mood) => drawn(id, mood).querySelector('[data-part="face"]')?.innerHTML
    )
    expect(new Set(faces).size).toBe(MOODS.length)
  })

  it("paints the disc grey for a sleeper only", () => {
    const disc = (mood: (typeof MOODS)[number]) =>
      drawn("cat", mood).querySelector('[data-part="disc"]')?.getAttribute("fill")
    expect(disc("asleep")).toBe("#8c8a99")
    expect(disc("waiting")).not.toBe("#8c8a99")
  })

  it.each(AVATAR_IDS)("puts a party hat on %s, in place of a cap or a beanie", (id) => {
    const party = drawn(id, "party")
    expect(party.querySelector('[data-part="party-hat"]')).not.toBeNull()
    expect(party.querySelector('[data-part="worn"]') === null).toBe(id === "dog" || id === "bear")
    expect(drawn(id, "waiting").querySelector('[data-part="party-hat"]')).toBeNull()
  })

  it("says its mood on the root, and rests when none is given", () => {
    expect(drawn("cat", "crying").querySelector("svg")?.getAttribute("data-mood")).toBe("crying")
    const plain = render(<Avatar id="cat" size={44} />).container
    expect(plain.querySelector("svg")?.getAttribute("data-mood")).toBe("waiting")
  })

  it("keeps an unknown id one plain circle in any mood", () => {
    expect(drawn("newt", "party").querySelector("svg")?.children).toHaveLength(1)
  })
})

describe("D230 the party hat stays on the disc", () => {
  it("leaves a gap above the pompom", () => {
    const pompom = drawn("cat", "party").querySelector('[data-part="party-hat"] circle')
    const top = Number(pompom?.getAttribute("cy")) - Number(pompom?.getAttribute("r"))
    // The head is drawn at translate(13 8) scale(.74), and the disc's top edge is 0.
    expect(8 + 0.74 * top).toBeGreaterThan(1)
  })
})
