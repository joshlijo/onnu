import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Avatar } from "../src/avatars/avatar"
import type { Mood } from "../src/avatars/mood"

const CLASSES = ["avatar-blink", "avatar-tear", "avatar-zs", "avatar-hop"]

function drawn(id: string, mood: Mood): HTMLElement {
  return render(<Avatar id={id} size={44} mood={mood} />).container
}

describe("D234 small motion", () => {
  it("blinks open eyes and leaves closed ones alone", () => {
    expect(drawn("cat", "waiting").querySelectorAll(".avatar-blink")).toHaveLength(1)
    expect(drawn("bear", "waiting").querySelectorAll(".avatar-blink")).toHaveLength(2)
  })

  it.each([
    ["crying", ".avatar-tear"],
    ["asleep", ".avatar-zs"],
    ["eager", "svg.avatar-hop"],
  ] as const)("moves something when %s", (mood, selector) => {
    expect(drawn("cat", mood).querySelector(selector)).not.toBeNull()
    expect(drawn("cat", "waiting").querySelector(selector)).toBeNull()
  })

  it("blinks the lashes with the eyes", () => {
    const eyes = [...drawn("bunny", "waiting").querySelectorAll(".avatar-blink")]
    expect(eyes).toHaveLength(2)
    for (const eye of eyes) expect(eye.querySelector("path")).not.toBeNull()
  })

  it("does not hop an id it cannot draw", () => {
    expect(drawn("unknown", "eager").querySelector(".avatar-hop")).toBeNull()
  })

  const css = () => readFileSync(resolve(process.cwd(), "src/avatars/avatar.css"), "utf8")

  it("moves only by transform and opacity", () => {
    const frames = [...css().matchAll(/@keyframes [\w-]+ \{([\s\S]*?)\n\}/g)]
    expect(frames).toHaveLength(CLASSES.length)
    const properties = frames.flatMap(([, body]) =>
      [...(body ?? "").matchAll(/([\w-]+):[^;{}]+;/g)].map(([, property]) => property)
    )
    expect([...new Set(properties)].sort()).toEqual(["opacity", "transform"])
  })

  it("stops the z marks after a while, so a sleeping lobby is not repainted for ever", () => {
    const rule = /\.avatar-zs \{\s*animation: ([^;]+);/.exec(css())?.[1] ?? ""
    expect(rule).toMatch(/ \d+$/)
    expect(rule).not.toContain("infinite")
  })

  it("moves nothing under reduced motion", () => {
    const still = css().split("@media (prefers-reduced-motion: reduce)")[1] ?? ""
    for (const name of CLASSES) expect(still).toContain(`.${name}`)
    expect(still).toContain("animation: none;")
  })
})
