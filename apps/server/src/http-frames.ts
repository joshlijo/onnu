import { hasExactKeys, isRecord } from "@onnu/rules"
import type { FrameMove, FrameReport, FrameRow } from "@onnu/protocol"
import {
  caller,
  fail,
  HTTP_BAD_REQUEST,
  HTTP_NO_CONTENT,
  HTTP_UNAUTHORIZED,
  readJson,
} from "./http-common"
import { logPush } from "./push/push-log"

const REPORT_KEYS: readonly string[] = ["place", "band", "rows"]
const ROW_KEYS: readonly string[] = ["move", "count", "fast", "median", "worst", "slow"]
const MOVES: readonly FrameMove[] = ["play", "draw", "deal", "tap"]
// A place or band id, never free text, so nothing else can reach the log.
const ID_PATTERN = /^[a-z-]{1,20}$/
const MAX_NUMBER = 1_000_000

const isId = (value: unknown): value is string =>
  typeof value === "string" && ID_PATTERN.test(value)

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= MAX_NUMBER

function parseRow(input: unknown): FrameRow | null {
  if (!isRecord(input) || !hasExactKeys(input, ROW_KEYS)) return null
  const { count, fast, median, worst, slow } = input
  const move = MOVES.find((known) => known === input.move)
  if (move === undefined || !isCount(count) || !isCount(fast) || !isCount(median)) return null
  return isCount(worst) && isCount(slow) ? { move, count, fast, median, worst, slow } : null
}

// D298: exact keys, known moves and whole numbers; else null.
function parseReport(input: unknown): FrameReport | null {
  if (!isRecord(input) || !hasExactKeys(input, REPORT_KEYS)) return null
  const { place, band, rows } = input
  if (!isId(place) || !isId(band) || !Array.isArray(rows)) return null
  if (rows.length === 0 || rows.length > MOVES.length) return null
  const parsed = rows.map(parseRow).filter((row) => row !== null)
  return parsed.length === rows.length ? { place, band, rows: parsed } : null
}

function phoneOf(request: Request): "iphone" | "android" | "other" {
  const agent = request.headers.get("user-agent") ?? ""
  if (agent.includes("iPhone")) return "iphone"
  return agent.includes("Android") ? "android" : "other"
}

// D298: one line in the Workers log for each report. Nothing is stored, and the line does not say
// whose it is.
export async function saveFrames(request: Request, env: Env): Promise<Response> {
  if ((await caller(request, env)) === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  const body = await readJson(request)
  const report = body === null ? null : parseReport(body.value)
  if (report === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  logPush(JSON.stringify({ event: "frames", phone: phoneOf(request), ...report }))
  return new Response(null, { status: HTTP_NO_CONTENT })
}
