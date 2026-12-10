import type { WelcomeAccepted, WelcomeLink } from "@onnu/protocol"
import { ID_BYTES } from "./constants"
import { randomId } from "./crypto"
import { directory } from "./directory-calls"
import {
  fail,
  HTTP_BAD_REQUEST,
  HTTP_CREATED,
  HTTP_NO_CONTENT,
  json,
  readJson,
} from "./http-common"
import {
  parseWelcomeAcceptBody,
  parseWelcomeCheckBody,
  parseWelcomeKeyBody,
} from "./http-welcome-bodies"

// D176: only Joshua's command knows the key. No bearer: the link code names the sender.
export async function createWelcomeLink(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request)
  const parsed = body === null ? null : parseWelcomeKeyBody(body.value)
  if (parsed === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  const token = await directory(env).createWelcome(parsed.key, parsed.code)
  if (token === null) return fail(HTTP_BAD_REQUEST, "welcome_refused")
  return json(HTTP_CREATED, { path: `/hi#${token}` } satisfies WelcomeLink)
}

export async function checkWelcomeLink(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request)
  const parsed = body === null ? null : parseWelcomeCheckBody(body.value)
  if (parsed === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  const open = await directory(env).openWelcome(parsed.token, parsed.claim)
  return open === null
    ? fail(HTTP_BAD_REQUEST, "welcome_used")
    : new Response(null, { status: HTTP_NO_CONTENT })
}

// D177: the room is made before the link is used, so a room that fails leaves it unused. A
// room whose link was taken meanwhile is never listed, so nobody sees it.
export async function acceptWelcomeLink(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request)
  if (body === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  const parsed = parseWelcomeAcceptBody(body.value)
  if (typeof parsed === "string") return fail(HTTP_BAD_REQUEST, parsed)
  const open = await directory(env).openWelcome(parsed.token, parsed.claim)
  if (open === null) return fail(HTTP_BAD_REQUEST, "welcome_used")
  const guestId = randomId(ID_BYTES)
  const roomId = randomId(ID_BYTES)
  if (open.state === "open") {
    const guest = { id: guestId, name: parsed.name, avatar: parsed.avatar }
    await env.ROOM.get(env.ROOM.idFromName(roomId)).createPair(roomId, open.sender, guest)
  }
  const accepted = await directory(env).useWelcome({ ...parsed, guestId, roomId })
  if (accepted === null) return fail(HTTP_BAD_REQUEST, "welcome_used")
  return json(HTTP_CREATED, accepted satisfies WelcomeAccepted)
}
