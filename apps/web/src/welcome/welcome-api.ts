import type { WelcomeAcceptBody, WelcomeAccepted, WelcomeCheckBody } from "@onnu/protocol"
import { call, NOTHING, type ApiResult } from "../api"
import { shaped } from "../shaped"

function readAccepted(value: unknown): WelcomeAccepted | null {
  const body = shaped(value, ["playerId", "token", "roomId"])
  if (body === null) return null
  const { playerId, token, roomId } = body
  const valid =
    typeof playerId === "string" && typeof token === "string" && typeof roomId === "string"
  return valid ? { playerId, token, roomId } : null
}

function post(path: string, body: unknown): Request {
  return new Request(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
}

// D177: is the link still open to this device? Asking does not use it.
export function checkWelcome(
  body: WelcomeCheckBody,
  fetchFn: typeof fetch
): Promise<ApiResult<true>> {
  return call(post("/api/welcome/check", body), NOTHING, fetchFn)
}

export function acceptWelcome(
  body: WelcomeAcceptBody,
  fetchFn: typeof fetch
): Promise<ApiResult<WelcomeAccepted>> {
  return call(post("/api/welcome/accept", body), readAccepted, fetchFn)
}
