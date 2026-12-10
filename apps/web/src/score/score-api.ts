import type { Score } from "@onnu/protocol"
import { call, type ApiResult } from "../api"
import { readScoreBody } from "./read-score"

// Bound to the window so the browser does not refuse it as an illegal invocation.
const browserFetch: typeof fetch = (input, init) => fetch(input, init)

// D180: your score with everyone, added up by the server.
export function readScore(
  token: string,
  fetchFn: typeof fetch = browserFetch
): Promise<ApiResult<Score>> {
  const request = new Request("/api/score", { headers: { authorization: `Bearer ${token}` } })
  return call(request, readScoreBody, fetchFn)
}
