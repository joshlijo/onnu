import { DIRECTORY_NAME, ID_BYTES, MAX_BODY_BYTES, ROOM_ID_PATTERN } from "./constants"
import { randomId, sha256Hex } from "./crypto"
import type { Player } from "./directory"
import type { ServerErrorCode } from "./errors"
import { bearerToken, parsePlayerBody } from "./http-bodies"

const HTTP_OK = 200
const HTTP_CREATED = 201
const HTTP_BAD_REQUEST = 400
const HTTP_UNAUTHORIZED = 401
const HTTP_NOT_FOUND = 404

const ROOM_SOCKET_PATH = /^\/api\/rooms\/([^/]+)\/ws$/

function json(status: number, body: unknown): Response {
  return Response.json(body, { status })
}

function fail(status: number, code: ServerErrorCode): Response {
  return json(status, { code })
}

// Null for a body over MAX_BODY_BYTES or one that is not JSON.
async function readJson(request: Request): Promise<{ value: unknown } | null> {
  const text = await request.text()
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return null
  try {
    const value: unknown = JSON.parse(text)
    return { value }
  } catch {
    return null
  }
}

function directory(env: Env) {
  return env.DIRECTORY.get(env.DIRECTORY.idFromName(DIRECTORY_NAME))
}

export async function playerFor(token: string, env: Env): Promise<Player | null> {
  return directory(env).findPlayer(await sha256Hex(token))
}

async function caller(request: Request, env: Env): Promise<Player | null> {
  const token = bearerToken(request)
  return token === null ? null : playerFor(token, env)
}

async function createPlayer(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request)
  if (body === null) return fail(HTTP_BAD_REQUEST, "bad_message")
  const parsed = parsePlayerBody(body.value)
  if (typeof parsed === "string") return fail(HTTP_BAD_REQUEST, parsed)
  return json(HTTP_CREATED, await directory(env).createPlayer(parsed.name, parsed.avatar))
}

async function readMe(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  return player === null ? fail(HTTP_UNAUTHORIZED, "unknown_token") : json(HTTP_OK, player)
}

// D36: a random room id the caller hosts. Only a room made here accepts sockets.
async function createRoom(request: Request, env: Env): Promise<Response> {
  const player = await caller(request, env)
  if (player === null) return fail(HTTP_UNAUTHORIZED, "unknown_token")
  const roomId = randomId(ID_BYTES)
  await env.ROOM.get(env.ROOM.idFromName(roomId)).create(player.id)
  return json(HTTP_CREATED, { roomId })
}

function openRoomSocket(request: Request, env: Env, roomId: string): Promise<Response> | Response {
  const isUpgrade = request.headers.get("upgrade")?.toLowerCase() === "websocket"
  if (!isUpgrade || !ROOM_ID_PATTERN.test(roomId)) return fail(HTTP_NOT_FOUND, "not_found")
  return env.ROOM.get(env.ROOM.idFromName(roomId)).fetch(request)
}

// D34: the Worker only routes. JSON in and out; same origin as the web app, so no CORS.
export function handleApi(request: Request, env: Env): Promise<Response> | Response {
  const { pathname } = new URL(request.url)
  const route = `${request.method} ${pathname}`
  if (route === "POST /api/players") return createPlayer(request, env)
  if (route === "GET /api/me") return readMe(request, env)
  if (route === "POST /api/rooms") return createRoom(request, env)
  const socketRoom = request.method === "GET" ? ROOM_SOCKET_PATH.exec(pathname)?.[1] : undefined
  if (socketRoom !== undefined) return openRoomSocket(request, env, socketRoom)
  return fail(HTTP_NOT_FOUND, "not_found")
}
