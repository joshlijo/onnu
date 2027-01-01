import { exports } from "cloudflare:workers"
import { afterEach, describe, expect, it, vi } from "vitest"
import { TEST_ORIGIN } from "./push"
import { createPlayer } from "./socket"

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15"
const ROW = { move: "draw", count: 40, fast: 16, median: 17, worst: 52, slow: 3 }
const REPORT = { place: "bar", band: "night", rows: [ROW] }

async function send(body: unknown, token?: string, agent = IPHONE): Promise<Response> {
  const headers: Record<string, string> = { "content-type": "application/json" }
  headers["user-agent"] = agent
  if (token !== undefined) headers.authorization = `Bearer ${token}`
  const init = { method: "POST", headers, body: JSON.stringify(body) }
  return exports.default.fetch(`${TEST_ORIGIN}/api/frames`, init)
}

function recordLog(): unknown[] {
  const lines: unknown[] = []
  vi.spyOn(console, "log").mockImplementation((line: string) => {
    lines.push(JSON.parse(line))
  })
  return lines
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe("D298 POST /api/frames", () => {
  it("logs one line with the kind of phone and the numbers, and nothing about the player", async () => {
    const { token } = await createPlayer("Player A")
    const lines = recordLog()
    expect((await send(REPORT, token)).status).toBe(204)
    expect(lines).toEqual([{ event: "frames", phone: "iphone", ...REPORT }])
  })

  it.each([
    ["Mozilla/5.0 (Linux; Android 16; SM-S911B) Chrome/159.0", "android"],
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "other"],
  ])("knows %s", async (agent, phone) => {
    const { token } = await createPlayer("Player A")
    const lines = recordLog()
    await send(REPORT, token, agent)
    expect(lines).toMatchObject([{ phone }])
  })

  it("needs a known token", async () => {
    const lines = recordLog()
    expect((await send(REPORT)).status).toBe(401)
    expect((await send(REPORT, "nope")).status).toBe(401)
    expect(lines).toEqual([])
  })

  it.each([
    ["an unknown field", { ...REPORT, name: "x" }],
    ["free text as a place", { ...REPORT, place: "Hello there" }],
    ["free text as a band", { ...REPORT, band: "a\nb" }],
    ["no rows", { ...REPORT, rows: [] }],
    ["too many rows", { ...REPORT, rows: [ROW, ROW, ROW, ROW, ROW] }],
    ["an unknown move", { ...REPORT, rows: [{ ...ROW, move: "other" }] }],
    ["text as a number", { ...REPORT, rows: [{ ...ROW, worst: "52" }] }],
    ["a negative number", { ...REPORT, rows: [{ ...ROW, slow: -1 }] }],
    ["a fraction", { ...REPORT, rows: [{ ...ROW, median: 16.7 }] }],
    ["an unknown field in a row", { ...REPORT, rows: [{ ...ROW, card: "red-5-1" }] }],
  ])("refuses %s", async (_what, body) => {
    const { token } = await createPlayer("Player A")
    const lines = recordLog()
    expect((await send(body, token)).status).toBe(400)
    expect(lines).toEqual([])
  })
})
