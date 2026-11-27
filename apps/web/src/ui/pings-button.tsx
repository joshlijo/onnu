import { useEffect, useState, type ReactNode } from "react"
import { PINGS_BUTTON } from "../content/pings"
import type { PushPlatform } from "../platform"
import { pingsState, turnOffPings, turnOnPings, type PingsState } from "../push/push-client"

type Props = {
  token: string
  platform: PushPlatform
  fetchFn: typeof fetch
  onInstall: () => void
}

// D72: "Turn on pings" until this device is subscribed, then "Pings on", which turns them off.
// Hidden where the browser cannot push; on iOS outside the home-screen app it opens D75's steps.
export function PingsButton({ token, platform, fetchFn, onInstall }: Props): ReactNode {
  const [state, setState] = useState<PingsState | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    void pingsState(platform, { token, fetchFn })
      .catch((): PingsState => "unsupported")
      .then((next) => {
        if (live) setState(next)
      })
    return () => {
      live = false
    }
  }, [platform, token, fetchFn])

  if (state === null || state === "unsupported") return null

  async function toggle(): Promise<void> {
    if (state === "install") {
      onInstall()
      return
    }
    setBusy(true)
    const change = state === "on" ? turnOffPings : turnOnPings
    setState(await change(token, platform, fetchFn).catch((): PingsState => "off"))
    setBusy(false)
  }

  const label = state === "on" ? PINGS_BUTTON.on : PINGS_BUTTON.turnOn
  return state === "blocked" ? (
    <p className="pings-blocked" data-testid="pings-button">
      {PINGS_BUTTON.blocked}
    </p>
  ) : (
    <button
      type="button"
      className="button button-quiet"
      aria-pressed={state === "on"}
      disabled={busy}
      onClick={() => void toggle()}
      data-testid="pings-button"
    >
      {label}
    </button>
  )
}
