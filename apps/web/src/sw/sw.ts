// D73: push and notificationclick only, plus taking over at once (A23). No fetch handler and no cache, so a deploy is never
// hidden behind a stale copy. Built by vite.sw.config.ts as one classic script, /sw.js.
import { notificationFor, notificationOptions, PING_ICON } from "./notification"
import { readPing } from "./read-ping"
import { takeOverAtOnce } from "./take-over"
import { PING_WORDS } from "../content/pings"

declare const self: ServiceWorkerGlobalScope

takeOverAtOnce(self)

function payloadOf(event: PushEvent): unknown {
  try {
    return event.data?.json()
  } catch {
    return null
  }
}

self.addEventListener("push", (event) => {
  const ping = readPing(payloadOf(event))
  // iOS revokes a subscription whose push shows nothing, so an unreadable one still shows.
  const shown =
    ping === null
      ? self.registration.showNotification(PING_WORDS.title, { icon: PING_ICON })
      : (() => {
          const shown = notificationFor(ping)
          return self.registration.showNotification(shown.title, notificationOptions(shown))
        })()
  event.waitUntil(shown)
})

function urlOf(notification: Notification): string {
  const data: unknown = notification.data
  const url: unknown = typeof data === "object" && data !== null ? Reflect.get(data, "url") : null
  return typeof url === "string" ? url : "/"
}

async function openRoom(url: string): Promise<void> {
  const target = new URL(url, self.location.origin).href
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true })
  const open = windows.find((client) => client.url === target)
  if (open !== undefined) {
    await open.focus()
    return
  }
  await self.clients.openWindow(target)
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(openRoom(urlOf(event.notification)))
})
