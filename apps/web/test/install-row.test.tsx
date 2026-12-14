import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { App } from "../src/app"
import { INSTALL_OTHER, INSTALL_STEPS } from "../src/content/install-steps"
import { saveToken } from "../src/device-token"
import { watchInstaller, type Installer } from "../src/install-prompt"
import type { PushPlatform } from "../src/platform"
import { navigate, replaceRoute } from "../src/route"
import { fakeFetch, jsonResponse } from "./fake-fetch"
import { fakeInstaller, fakePlatform } from "./fake-push"

const ME = { id: "a", name: "Player A", avatar: "cat", pair: null }

async function tapInstallRow(platform: PushPlatform): Promise<void> {
  window.history.replaceState(null, "", "/me")
  saveToken(window.localStorage, "good-token")
  render(
    <App
      fetchFn={fakeFetch(jsonResponse(200, ME))}
      storage={window.localStorage}
      platform={platform}
    />
  )
  fireEvent.click(await screen.findByTestId("add-to-home"))
}

describe("D190 the install row", () => {
  it("on an iPhone shows Safari's steps without asking the browser", async () => {
    const prompt = vi.fn(() => Promise.resolve(false))
    const install = fakeInstaller({ prompt })
    await tapInstallRow(fakePlatform({ ios: true, hasPushManager: false, install }))
    expect(screen.getByRole("heading").textContent).toBe(INSTALL_STEPS.title)
    expect(prompt).not.toHaveBeenCalled()
  })

  it("opens the browser's own install box, and stays on the profile", async () => {
    const prompt = vi.fn(() => Promise.resolve(true))
    await tapInstallRow(fakePlatform({ install: fakeInstaller({ prompt }) }))
    await Promise.resolve()
    expect(prompt).toHaveBeenCalledOnce()
    expect(screen.queryByTestId("install-steps")).toBeNull()
    expect(screen.queryByTestId("profile")).not.toBeNull()
  })

  it("with no box to open, shows steps that are true outside Safari", async () => {
    await tapInstallRow(fakePlatform())
    await waitFor(() => {
      expect(screen.queryByTestId("install-steps")).not.toBeNull()
    })
    expect(screen.getByRole("heading").textContent).toBe(INSTALL_OTHER.title)
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(
      INSTALL_OTHER.steps
    )
    expect(screen.queryByTestId("share-icon")).toBeNull()
    fireEvent.click(screen.getByTestId("install-back"))
    expect(screen.queryByTestId("profile")).not.toBeNull()
  })

  it("closes the steps when Android's Back changes the page under them", async () => {
    await tapInstallRow(fakePlatform())
    await screen.findByTestId("install-steps")
    act(() => {
      replaceRoute("/")
    })
    expect(screen.queryByTestId("install-steps")).toBeNull()
    expect(screen.queryByTestId("home")).not.toBeNull()
    // And they are not waiting on the profile next time.
    act(() => {
      navigate("/me")
    })
    expect(screen.queryByTestId("profile")).not.toBeNull()
  })
})

describe("D190 once installed", () => {
  it("the row goes as soon as the browser says the app was installed", async () => {
    const target = new EventTarget()
    const install: Installer = watchInstaller(target)
    window.history.replaceState(null, "", "/me")
    saveToken(window.localStorage, "good-token")
    render(
      <App
        fetchFn={fakeFetch(jsonResponse(200, ME))}
        storage={window.localStorage}
        platform={fakePlatform({ install })}
      />
    )
    await screen.findByTestId("add-to-home")
    act(() => {
      target.dispatchEvent(new Event("appinstalled"))
    })
    expect(screen.queryByTestId("add-to-home")).toBeNull()
  })
})

// A browser's offer to install: prompt() opens its box.
function offer(prompt: () => Promise<void>): Event {
  return Object.assign(new Event("beforeinstallprompt", { cancelable: true }), { prompt })
}

describe("D190 the browser's offer", () => {
  it("is not there until the browser makes it", async () => {
    expect(await watchInstaller(new EventTarget()).prompt()).toBe(false)
  })

  it("is held back from the browser's own banner and opened on request, once", async () => {
    const target = new EventTarget()
    const install = watchInstaller(target)
    const prompt = vi.fn(() => Promise.resolve())
    const event = offer(prompt)
    target.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(await install.prompt()).toBe(true)
    expect(await install.prompt()).toBe(false)
    expect(prompt).toHaveBeenCalledOnce()
  })

  it("tapped again while its box is open, opens nothing else", async () => {
    const target = new EventTarget()
    const install = watchInstaller(target)
    let answer = (): void => undefined
    const prompt = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          answer = resolve
        })
    )
    target.dispatchEvent(offer(prompt))
    const first = install.prompt()
    const second = install.prompt()
    answer()
    // True for both, so neither tap falls through to the written steps.
    expect(await Promise.all([first, second])).toEqual([true, true])
    expect(prompt).toHaveBeenCalledOnce()
  })

  it("that the browser then refuses counts as no box", async () => {
    const target = new EventTarget()
    const install = watchInstaller(target)
    target.dispatchEvent(offer(() => Promise.reject(new Error("refused"))))
    expect(await install.prompt()).toBe(false)
  })
})

describe("A59 D246 installing after joining in Safari", () => {
  it("says to link the new app with a code, on an iPhone", async () => {
    await tapInstallRow(fakePlatform({ ios: true, hasPushManager: false }))
    expect(screen.queryByText(INSTALL_STEPS.linkFirst)).not.toBeNull()
  })

  it("says nothing of codes elsewhere", async () => {
    await tapInstallRow(fakePlatform())
    await screen.findByTestId("install-steps")
    expect(screen.queryByText(INSTALL_STEPS.linkFirst)).toBeNull()
  })
})
