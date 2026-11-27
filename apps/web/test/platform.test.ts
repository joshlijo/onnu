import { describe, expect, it } from "vitest"
import { isIos, registrationOf, type PushRegistrationLike } from "../src/platform"
import { FakePushManager } from "./fake-push"

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
const MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15"
const ANDROID =
  "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"

describe("D75 iOS", () => {
  it("an iPhone is iOS", () => {
    expect(isIos({ userAgent: IPHONE, maxTouchPoints: 5 })).toBe(true)
  })

  it("an iPad that says Macintosh with touch points is iOS", () => {
    expect(isIos({ userAgent: MAC, maxTouchPoints: 5 })).toBe(true)
  })

  it("a Mac without touch points is not", () => {
    expect(isIos({ userAgent: MAC, maxTouchPoints: 0 })).toBe(false)
    expect(isIos({ userAgent: ANDROID, maxTouchPoints: 5 })).toBe(false)
  })
})

describe("D72 the service worker on first load", () => {
  const never = new Promise<never>(() => undefined)

  it("waits for the worker that is still installing, so the button is not hidden", async () => {
    const { registration } = new FakePushManager()
    const container = {
      ready: Promise.resolve(registration),
      getRegistration: (): Promise<PushRegistrationLike | undefined> => Promise.resolve(undefined),
    }
    expect(await registrationOf(container, () => never)).toBe(registration)
  })

  it("with no worker at all (the dev server) it gives up after the wait", async () => {
    const container = {
      ready: never,
      getRegistration: (): Promise<PushRegistrationLike | undefined> => Promise.resolve(undefined),
    }
    expect(await registrationOf(container, () => Promise.resolve())).toBeUndefined()
  })
})
