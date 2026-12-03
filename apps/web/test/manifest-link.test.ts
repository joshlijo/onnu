import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { isRecord } from "@onnu/rules"
import { afterEach, describe, expect, it } from "vitest"
import { APP_MANIFEST_PATH, pointManifest } from "../src/manifest-link"

const PAGE_MANIFEST = "/manifest.webmanifest"

function addManifestLink(): HTMLLinkElement {
  const link = document.createElement("link")
  link.rel = "manifest"
  link.setAttribute("href", PAGE_MANIFEST)
  document.head.append(link)
  return link
}

function readManifest(file: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(
    // Vitest runs in apps/web, so public/ is relative to it.
    readFileSync(resolve(process.cwd(), "public", file), "utf8")
  )
  if (!isRecord(parsed)) throw new Error(`${file} is not an object`)
  return parsed
}

afterEach(() => {
  document.head.innerHTML = ""
})

describe("D93 the installed app opens on Home outside iOS", () => {
  it("outside iOS the link points at the app manifest", () => {
    const link = addManifestLink()
    pointManifest(document, false)
    expect(link.getAttribute("href")).toBe(APP_MANIFEST_PATH)
  })

  it("on iOS the link is left alone", () => {
    const link = addManifestLink()
    pointManifest(document, true)
    expect(link.getAttribute("href")).toBe(PAGE_MANIFEST)
  })

  it("no manifest link changes nothing", () => {
    pointManifest(document, false)
    expect(document.head.innerHTML).toBe("")
  })

  it("both manifests have id / and only the app manifest has start_url /", () => {
    const page = readManifest("manifest.webmanifest")
    const app = readManifest("manifest-app.webmanifest")
    expect(page.id).toBe("/")
    expect(app.id).toBe("/")
    expect("start_url" in page).toBe(false)
    expect(app.start_url).toBe("/")
    expect({ ...app, start_url: undefined }).toEqual({ ...page, start_url: undefined })
    expect(APP_MANIFEST_PATH).toBe("/manifest-app.webmanifest")
  })
})
