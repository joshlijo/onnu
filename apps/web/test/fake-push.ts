import type { Installer } from "../src/install-prompt"
import type { PushPlatform, PushRegistrationLike, PushSubscriptionLike } from "../src/platform"

export const PUBLIC_KEY =
  "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8"
export const SUBSCRIPTION = {
  endpoint: "https://fcm.googleapis.com/fcm/send/device-1",
  keys: { p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6", auth: "BTBZMqHH6r4Tts7J_aSIgg" },
}

// The key as the browser keeps it on the subscription: its own copy of the bytes.
function keyBuffer(key: unknown): ArrayBuffer | null {
  return key instanceof Uint8Array ? Uint8Array.from(key).buffer : null
}

// A browser's push machinery, recording what the app asked of it.
export class FakePushManager {
  subscription: PushSubscriptionLike | null = null
  subscribedWith: unknown[] = []
  unsubscribed = 0

  readonly registration: PushRegistrationLike = {
    pushManager: {
      getSubscription: () => Promise.resolve(this.subscription),
      subscribe: (options) => {
        this.subscribedWith.push(options)
        this.subscription = {
          options: { applicationServerKey: keyBuffer(options.applicationServerKey) },
          toJSON: () => ({ ...SUBSCRIPTION, expirationTime: null }),
          unsubscribe: () => {
            this.unsubscribed++
            this.subscription = null
            return Promise.resolve(true)
          },
        }
        return Promise.resolve(this.subscription)
      },
    },
  }
}

// A browser that offers no install box and has installed nothing.
export function fakeInstaller(overrides: Partial<Installer> = {}): Installer {
  return {
    prompt: () => Promise.resolve(false),
    installed: () => false,
    subscribe: () => () => undefined,
    ...overrides,
  }
}

export function fakePlatform(overrides: Partial<PushPlatform> = {}): PushPlatform & {
  push: FakePushManager
  asked: number
} {
  const push = new FakePushManager()
  const platform = {
    push,
    asked: 0,
    ios: false,
    standalone: false,
    hasPushManager: true,
    registration: () => Promise.resolve(push.registration),
    permission: (): NotificationPermission => "default",
    requestPermission: (): Promise<NotificationPermission> => {
      platform.asked++
      return Promise.resolve("granted")
    },
    install: fakeInstaller(),
    ...overrides,
  }
  return platform
}
