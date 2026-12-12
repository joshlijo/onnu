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
