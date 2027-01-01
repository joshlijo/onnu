import { describe, expect, it } from "vitest"
import { assetFile, isAssetPath } from "../src/asset-file"

const YEAR = "public, max-age=31556952, immutable"
const ask = new Request("https://onnu.test/assets/index-abc.js")

const answering = (response: Response): { fetch: () => Promise<Response> } => ({
  fetch: () => Promise.resolve(response),
})

describe("D287 a missing app file is never kept", () => {
  it("passes a real file through with its year", async () => {
    const file = new Response("x", {
      headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": YEAR },
    })
    const answer = await assetFile(ask, answering(file))
    expect(answer.status).toBe(200)
    expect(answer.headers.get("Cache-Control")).toBe(YEAR)
  })

  it("passes a 'not modified' through", async () => {
    const answer = await assetFile(ask, answering(new Response(null, { status: 304 })))
    expect(answer.status).toBe(304)
  })

  it("answers not found when the app's page comes back in place of the file", async () => {
    const page = new Response("<!doctype html>", {
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": YEAR },
    })
    const answer = await assetFile(ask, answering(page))
    expect(answer.status).toBe(404)
    expect(answer.headers.get("Cache-Control")).toBe("no-store")
    expect(await answer.text()).toBe("")
  })

  it("guards only the hashed files", () => {
    expect(isAssetPath("https://onnu.test/assets/index-abc.js")).toBe(true)
    expect(isAssetPath("https://onnu.test/api/assets/")).toBe(false)
  })
})
