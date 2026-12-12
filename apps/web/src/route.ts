import { useSyncExternalStore } from "react"

export type Route =
  | { name: "home" }
  | { name: "room"; roomId: string }
  | { name: "link" }
  | { name: "hi" }
  | { name: "scenes" }
  | { name: "me" }
  | { name: "edit" }
  | { name: "note" }
  | { name: "album" }
  | { name: "rules" }
  | { name: "device" }
  | { name: "games" }
  | { name: "score" }

// A copy of the server's D36 pattern (apps/server/src/constants.ts). D44 keeps
// @onnu/protocol types-only, so the value cannot be shared from there.
export const ROOM_ID_PATTERN = /^[A-Za-z0-9_-]{22}$/

const ROOM_PREFIX = "/r/"
// D76: a second device opens /link#<code>; the fragment never reaches the server.
export const LINK_PATH = "/link"
// D177: the welcome link is /hi#<token>; the fragment never reaches the server.
export const HI_PATH = "/hi"
export const HOME_PATH = "/"
// D128: the unlinked check page for the places.
export const SCENES_PATH = "/scenes"
// D171: the profile and its screens have addresses, so Android's Back steps through them.
export const ME_PATH = "/me"
export const ALBUM_PATH = "/me/album"
export const EDIT_PATH = "/me/edit"
export const NOTE_PATH = "/me/note"
export const RULES_PATH = "/me/rules"
export const SCORE_PATH = "/me/score"
// D188: every open game, from the phone Home.
export const GAMES_PATH = "/games"
// D191: showing a code to another device. LINK_PATH above is where that code lands.
export const LINK_DEVICE_PATH = "/me/link"
const HOME: Route = { name: "home" }

// D47, D76, D128, D171, D188, D191: anything not listed here is home.
export function parseRoute(pathname: string): Route {
  if (pathname === LINK_PATH) return { name: "link" }
  if (pathname === HI_PATH) return { name: "hi" }
  if (pathname === SCENES_PATH) return { name: "scenes" }
  if (pathname === ME_PATH) return { name: "me" }
  if (pathname === ALBUM_PATH) return { name: "album" }
  if (pathname === EDIT_PATH) return { name: "edit" }
  if (pathname === NOTE_PATH) return { name: "note" }
  if (pathname === RULES_PATH) return { name: "rules" }
  if (pathname === SCORE_PATH) return { name: "score" }
  if (pathname === LINK_DEVICE_PATH) return { name: "device" }
  if (pathname === GAMES_PATH) return { name: "games" }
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

// Marks the history entries the app pushed: only those are safe to step back from.
const PUSHED = { inApp: true } as const

export function navigate(path: string): void {
  window.history.pushState(PUSHED, "", path)
  for (const listener of listeners) listener()
}

// Like navigate, but the current entry is replaced, so Back never returns to it.
export function replaceRoute(path: string): void {
  window.history.replaceState(null, "", path)
  for (const listener of listeners) listener()
}

// history.back() takes effect later, at popstate. Until then the same screen is up, and a
// second tap would step back again, possibly out of the app.
let steppingBack = false

function stepBack(): void {
  if (steppingBack) return
  steppingBack = true
  window.addEventListener(
    "popstate",
    () => {
      steppingBack = false
    },
    { once: true }
  )
  window.history.back()
}

// An on-screen back button. A page opened directly has no app page behind it, so
// stepping back would leave the app; it goes to its parent instead.
export function goBack(parent: string): void {
  const state: unknown = window.history.state
  if (typeof state === "object" && state !== null && "inApp" in state) stepBack()
  else replaceRoute(parent)
}

// D238: a profile page opened directly has no app page behind it, so Android's Back would leave
// the app. Its parents are put under it. A page the app pushed, or a reload of one, has its own.
export function seedBackStack(): void {
  const path = window.location.pathname
  if (window.history.state !== null) return
  if (path !== ME_PATH && !path.startsWith(`${ME_PATH}/`)) return
  const address = `${path}${window.location.search}${window.location.hash}`
  window.history.replaceState(null, "", HOME_PATH)
  if (path !== ME_PATH) window.history.pushState(PUSHED, "", ME_PATH)
  window.history.pushState(PUSHED, "", address)
}

export function useRoute(): Route {
  return parseRoute(useSyncExternalStore(subscribe, currentPathname))
}
