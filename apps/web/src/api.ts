import { isRecord } from "@onnu/rules"
import type {
  EditMeBody,
  ErrorCode,
  FrameReport,
  GamesList,
  LinkCode,
  Me,
  PlayerCreated,
  PushKey,
  PushSubscriptionBody,
  RoomCreated,
} from "@onnu/protocol"
import { readGamesBody } from "./read-games"
import { readMeBody } from "./read-me"
import { shaped } from "./shaped"
import { isErrorCode } from "./room/error-text"

export type ApiResult<T> = { ok: true; value: T } | { ok: false; code: ErrorCode | "network" }

type Fetch = typeof fetch

// Bound to the window so the browser does not refuse it as an illegal invocation.
const browserFetch: Fetch = (input, init) => fetch(input, init)

const BAD_BODY = { ok: false, code: "bad_message" } as const

function readPlayerCreated(value: unknown): PlayerCreated | null {
  const body = shaped(value, ["playerId", "token"])
  if (body === null) return null
  const { playerId, token } = body
  return typeof playerId === "string" && typeof token === "string" ? { playerId, token } : null
}

function readRoomCreated(value: unknown): RoomCreated | null {
  const roomId = shaped(value, ["roomId"])?.roomId
  return typeof roomId === "string" ? { roomId } : null
}

function readLinkCodeBody(value: unknown): LinkCode | null {
  const body = shaped(value, ["code", "expiresAt"])
  if (body === null) return null
  const { code, expiresAt } = body
  return typeof code === "string" && typeof expiresAt === "number" ? { code, expiresAt } : null
}

function readPushKeyBody(value: unknown): PushKey | null {
  const publicKey = shaped(value, ["publicKey"])?.publicKey
  return typeof publicKey === "string" ? { publicKey } : null
}

// A 204 has no body to read; success is all there is to know.
const HTTP_NO_CONTENT = 204
export const NOTHING = (): true => true

export async function call<T>(
  request: Request,
  read: (body: unknown) => T | null,
  fetchFn: Fetch
): Promise<ApiResult<T>> {
  let response: Response
  try {
    response = await fetchFn(request)
  } catch {
    return { ok: false, code: "network" }
  }
  if (response.status === HTTP_NO_CONTENT) {
    const value = read(null)
    return value === null ? BAD_BODY : { ok: true, value }
  }
  let body: unknown
  try {
    body = await response.json()
  } catch {
    // A failed response that is not our JSON came from a proxy or an edge error page: the
    // server itself was not reached.
    return response.ok ? BAD_BODY : { ok: false, code: "network" }
  }
  if (!response.ok) {
    const code = isRecord(body) ? body.code : undefined
    return isErrorCode(code) ? { ok: false, code } : BAD_BODY
  }
  const value = read(body)
  return value === null ? BAD_BODY : { ok: true, value }
}

// D35: the token travels only in this header, never in a URL.
function bearer(token: string): Record<string, string> {
  return { authorization: `Bearer ${token}` }
}

export function createPlayer(
  name: string,
  avatar: string,
  fetchFn: Fetch = browserFetch
): Promise<ApiResult<PlayerCreated>> {
  const request = new Request("/api/players", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, avatar }),
  })
  return call(request, readPlayerCreated, fetchFn)
}

export function readMe(token: string, fetchFn: Fetch = browserFetch): Promise<ApiResult<Me>> {
  return call(new Request("/api/me", { headers: bearer(token) }), readMeBody, fetchFn)
}

// D174: your new name and avatar, saved everywhere, and what you call your partner.
export function saveMe(
  token: string,
  change: EditMeBody,
  fetchFn: Fetch = browserFetch
): Promise<ApiResult<Me>> {
  const request = new Request("/api/me", {
    method: "PUT",
    headers: { ...bearer(token), "content-type": "application/json" },
    body: JSON.stringify(change),
  })
  return call(request, readMeBody, fetchFn)
}

// D91: the open games this player is in, the one waiting on them first.
export function readGames(
  token: string,
  fetchFn: Fetch = browserFetch
): Promise<ApiResult<GamesList>> {
  return call(new Request("/api/games", { headers: bearer(token) }), readGamesBody, fetchFn)
}

export function createRoom(
  token: string,
  fetchFn: Fetch = browserFetch
): Promise<ApiResult<RoomCreated>> {
  const request = new Request("/api/rooms", { method: "POST", headers: bearer(token) })
  return call(request, readRoomCreated, fetchFn)
}

// D72, A13: the VAPID public key the browser subscribes with.
export function readPushKey(fetchFn: Fetch = browserFetch): Promise<ApiResult<PushKey>> {
  return call(new Request("/api/push-key"), readPushKeyBody, fetchFn)
}

// D70: this device's subscription; a second save replaces the first.
export function savePush(
  token: string,
  body: PushSubscriptionBody,
  fetchFn: Fetch = browserFetch
): Promise<ApiResult<true>> {
  const request = new Request("/api/push", {
    method: "PUT",
    headers: { ...bearer(token), "content-type": "application/json" },
    body: JSON.stringify(body),
  })
  return call(request, NOTHING, fetchFn)
}

// D298: this page's frame times. `keepalive` lets it finish while the page is being closed.
export function sendFrames(
  token: string,
  report: FrameReport,
  fetchFn: Fetch = browserFetch
): Promise<ApiResult<true>> {
  const request = new Request("/api/frames", {
    method: "POST",
    headers: { ...bearer(token), "content-type": "application/json" },
    body: JSON.stringify(report),
    keepalive: true,
  })
  return call(request, NOTHING, fetchFn)
}

export function deletePush(token: string, fetchFn: Fetch = browserFetch): Promise<ApiResult<true>> {
  return call(
    new Request("/api/push", { method: "DELETE", headers: bearer(token) }),
    NOTHING,
    fetchFn
  )
}

// D76: a one-time code for linking another device to this player.
export function createLinkCode(
  token: string,
  fetchFn: Fetch = browserFetch
): Promise<ApiResult<LinkCode>> {
  const request = new Request("/api/link-codes", { method: "POST", headers: bearer(token) })
  return call(request, readLinkCodeBody, fetchFn)
}

// D76, D77: the new device swaps the code for a token of its own.
export function redeemLinkCode(
  code: string,
  fetchFn: Fetch = browserFetch
): Promise<ApiResult<PlayerCreated>> {
  const request = new Request("/api/devices", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code }),
  })
  return call(request, readPlayerCreated, fetchFn)
}
