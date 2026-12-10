import { MAX_BODY_BYTES } from "./constants"
import type { Player } from "./directory"
import { directoryCalls, playerFor } from "./directory-calls"
import type { HttpError, ServerErrorCode } from "@onnu/protocol"
import { bearerToken } from "./http-bodies"

export const HTTP_OK = 200
export const HTTP_CREATED = 201
export const HTTP_NO_CONTENT = 204
export const HTTP_BAD_REQUEST = 400
export const HTTP_UNAUTHORIZED = 401
export const HTTP_NOT_FOUND = 404
export const HTTP_SERVICE_UNAVAILABLE = 503

export function json(status: number, body: unknown): Response {
  return Response.json(body, { status })
}

export function fail(status: number, code: ServerErrorCode): Response {
  return json(status, { code } satisfies HttpError)
}

// The body's bytes, or null past MAX_BODY_BYTES. Stops reading there, so a large body is
// never buffered whole.
async function readCapped(request: Request): Promise<Uint8Array | null> {
  const declared = Number(request.headers.get("content-length") ?? "0")
  if (declared > MAX_BODY_BYTES || request.body === null) {
    return declared > MAX_BODY_BYTES ? null : new Uint8Array()
  }
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const result: ReadableStreamReadResult<unknown> = await reader.read()
    if (result.done) break
    const value = result.value
    if (!(value instanceof Uint8Array)) return null
    size += value.length
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return bytes
}

// Null for a body over MAX_BODY_BYTES or one that is not JSON.
export async function readJson(request: Request): Promise<{ value: unknown } | null> {
  const bytes = await readCapped(request)
  if (bytes === null) return null
  const text = new TextDecoder().decode(bytes)
  try {
    const value: unknown = JSON.parse(text)
    return { value }
  } catch {
    return null
  }
}

export async function caller(request: Request, env: Env): Promise<Player | null> {
  const token = bearerToken(request)
  return token === null ? null : playerFor(token, directoryCalls(env))
}
