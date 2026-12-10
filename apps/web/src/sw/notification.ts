import type { PingPayload } from "@onnu/protocol"
import { PING_WORDS } from "../content/pings"

export type ShownPing = { title: string; body: string; tag: string; url: string }

// D67: the expiry time as IST wall-clock HH:mm, whatever the phone's own time zone.
const IST_TIME = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Kolkata",
})

function mainLine(payload: PingPayload): string | null {
  switch (payload.kind) {
    case "turn":
      // D201: cards waiting matter more than who moved.
      if (payload.take !== null) {
        return PING_WORDS.forced(PING_WORDS.forcedBy[payload.take.reason], payload.take.count)
      }
      return payload.actorName === null ? PING_WORDS.turn : PING_WORDS.turnBy(payload.actorName)
    case "reminder":
      return PING_WORDS.reminder
    case "ending":
      return null
  }
}

// D71: codes in, words from content out. The tag is the room, so a newer ping replaces an
// older one; a held ping that carried the warning (D68) shows both lines.
export function notificationFor(payload: PingPayload): ShownPing {
  const ending =
    payload.expiresAt === null ? null : PING_WORDS.ending(IST_TIME.format(payload.expiresAt))
  const lines = [mainLine(payload), ending].filter((line) => line !== null)
  return {
    title: PING_WORDS.title,
    body: lines.join(" "),
    tag: payload.roomId,
    // The same path as roomPath in route.ts, which the worker cannot import (it pulls in React).
    url: `/r/${payload.roomId}`,
  }
}

// D71, A22: the app icon (D74). Without one, Android draws the app name's first letter.
export const PING_ICON = "/icons/icon-192.png"

// Chrome replaces a same-tag notification silently unless renotify is set, and the DOM types
// no longer list renotify, so it is added through an intersection, not a cast.
type PingOptions = NotificationOptions & { renotify: boolean; data: { url: string } }

export function notificationOptions(shown: ShownPing): PingOptions {
  return {
    body: shown.body,
    tag: shown.tag,
    renotify: true,
    icon: PING_ICON,
    data: { url: shown.url },
  }
}
