// D190: Chrome and Edge offer to install the app with an event, early and once. It is held
// here so the profile's row can open the browser's own box when tapped.
type InstallOffer = Event & { prompt: () => Promise<unknown> }

export type Installer = {
  // Opens the browser's box; false when there is none to open.
  prompt: () => Promise<boolean>
  // Whether the browser has said, since this page loaded, that the app was installed.
  installed: () => boolean
  // Calls back when that happens; the returned call stops listening.
  subscribe: (onChange: () => void) => () => void
}

function isInstallOffer(event: Event): event is InstallOffer {
  return "prompt" in event && typeof event.prompt === "function"
}

export function watchInstaller(target: EventTarget): Installer {
  let offered: InstallOffer | null = null
  let open: Promise<boolean> | null = null
  let installed = false
  target.addEventListener("beforeinstallprompt", (event) => {
    if (!isInstallOffer(event)) return
    // Keeps the browser's own banner away, so the offer is still ours to open.
    event.preventDefault()
    offered = event
  })
  target.addEventListener("appinstalled", () => {
    installed = true
  })

  async function show(offer: InstallOffer): Promise<boolean> {
    try {
      await offer.prompt()
      return true
    } catch {
      return false
    } finally {
      open = null
    }
  }

  return {
    prompt: () => {
      // A second tap while the box is up gets the same answer as the first.
      if (open !== null) return open
      const offer = offered
      if (offer === null) return Promise.resolve(false)
      // An offer works once.
      offered = null
      open = show(offer)
      return open
    },
    installed: () => installed,
    subscribe: (onChange) => {
      target.addEventListener("appinstalled", onChange)
      return () => {
        target.removeEventListener("appinstalled", onChange)
      }
    },
  }
}
