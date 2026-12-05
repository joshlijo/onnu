import { useSyncExternalStore } from "react"

export type Route =
  { name: "home" } | { name: "room"; roomId: string } | { name: "link" } | { name: "scenes" }

// A copy of the server's D36 pattern (apps/server/src/constants.ts). D44 keeps
// @onnu/protocol types-only, so the value cannot be shared from there.
export const ROOM_ID_PATTERN = /^[A-Za-z0-9_-]{22}$/

const ROOM_PREFIX = "/r/"
// D76: a second device opens /link#<code>; the fragment never reaches the server.
export const LINK_PATH = "/link"
export const HOME_PATH = "/"
// D128: the unlinked check page for the places.
export const SCENES_PATH = "/scenes"
const HOME: Route = { name: "home" }

// D47, D76, D128: four routes; anything else is home.
export function parseRoute(pathname: string): Route {
  if (pathname === LINK_PATH) return { name: "link" }
  if (pathname === SCENES_PATH) return { name: "scenes" }
  if (!pathname.startsWith(ROOM_PREFIX)) return HOME
  const roomId = pathname.slice(ROOM_PREFIX.length)
  return ROOM_ID_PATTERN.test(roomId) ? { name: "room", roomId } : HOME
}

export function roomPath(roomId: string): string {
  return `${ROOM_PREFIX}${roomId}`
}

const listeners = new Set<() => void>()

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener("popstate", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("popstate", listener)
  }
}

function currentPathname(): string {
  return window.location.pathname
}

export function navigate(path: string): void {
  window.history.pushState(null, "", path)
  for (const listener of listeners) listener()
}

// Like navigate, but the current entry is replaced, so Back never returns to it.
export function replaceRoute(path: string): void {
  window.history.replaceState(null, "", path)
  for (const listener of listeners) listener()
}

export function useRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribe, currentPathname))
}
