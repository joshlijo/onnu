// D72, D75: what the browser can do for pings, narrowed to the calls the app makes, so tests
// can stand in for it (like SocketLike for the WebSocket).
export type PushSubscriptionLike = {
  toJSON(): PushSubscriptionJSON
  unsubscribe(): Promise<boolean>
}

export type PushRegistrationLike = {
  pushManager: {
    getSubscription(): Promise<PushSubscriptionLike | null>
    subscribe(options: PushSubscriptionOptionsInit): Promise<PushSubscriptionLike>
  }
}

export type PushPlatform = {
  ios: boolean
  standalone: boolean
  hasPushManager: boolean
  // The service worker's registration, or undefined (no worker, as in the dev server).
  registration: () => Promise<PushRegistrationLike | undefined>
  permission: () => NotificationPermission
  requestPermission: () => Promise<NotificationPermission>
}

const IOS_DEVICE = /iPhone|iPod|iPad/
const MAC = /Macintosh/

// D75: every iOS and iPadOS browser. An iPad asks for the desktop site and says Macintosh,
// but a Mac has no touch points.
export function isIos(nav: { userAgent: string; maxTouchPoints: number }): boolean {
  return IOS_DEVICE.test(nav.userAgent) || (MAC.test(nav.userAgent) && nav.maxTouchPoints > 1)
}

// The home-screen app. Safari's own flag is not in the DOM types, so it is read by name.
export function isStandalone(win: Window): boolean {
  return (
    win.matchMedia("(display-mode: standalone)").matches ||
    Reflect.get(win.navigator, "standalone") === true
  )
}

export function browserPlatform(): PushPlatform {
  const hasNotification = "Notification" in window
  return {
    ios: isIos(navigator),
    standalone: isStandalone(window),
    hasPushManager: "PushManager" in window,
    registration: () =>
      "serviceWorker" in navigator
        ? navigator.serviceWorker.getRegistration()
        : Promise.resolve(undefined),
    permission: () => (hasNotification ? Notification.permission : "default"),
    requestPermission: () =>
      hasNotification ? Notification.requestPermission() : Promise.resolve("denied"),
  }
}
