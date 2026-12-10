import { watchInstaller, type Installer } from "./install-prompt"

// D72, D75: what the browser can do for pings, narrowed to the calls the app makes, so tests
// can stand in for it (like SocketLike for the WebSocket).
export type PushSubscriptionLike = {
  options: { applicationServerKey: ArrayBuffer | null }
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
  // D190: the browser's own way of installing the app.
  install: Installer
}

// The parts of navigator.serviceWorker used here.
type WorkerContainerLike = {
  ready: Promise<PushRegistrationLike>
  getRegistration(): Promise<PushRegistrationLike | undefined>
}

// How long a first visit waits for the worker main.tsx just registered.
const READY_WAIT_MS = 3000

// D72: `ready` resolves once a worker is active, which a first visit needs before it can
// subscribe; it never resolves where no worker is registered (the dev server), so after a
// short wait the plain lookup answers instead.
export function registrationOf(
  container: WorkerContainerLike,
  wait: () => Promise<void>
): Promise<PushRegistrationLike | undefined> {
  return Promise.race([container.ready, wait().then(() => container.getRegistration())])
}

function waitBriefly(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, READY_WAIT_MS)
  })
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
    install: watchInstaller(window),
    ios: isIos(navigator),
    standalone: isStandalone(window),
    hasPushManager: "PushManager" in window,
    registration: () =>
      "serviceWorker" in navigator
        ? registrationOf(navigator.serviceWorker, waitBriefly)
        : Promise.resolve(undefined),
    permission: () => (hasNotification ? Notification.permission : "default"),
    requestPermission: () =>
      hasNotification ? Notification.requestPermission() : Promise.resolve("denied"),
  }
}
