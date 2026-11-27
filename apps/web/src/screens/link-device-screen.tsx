import { useEffect, useState, type ReactNode } from "react"
import type { ErrorCode, LinkCode } from "@onnu/protocol"
import { createLinkCode } from "../api"
import { LINKING } from "../content/linking"
import { apiErrorText } from "../room/error-text"
import { LINK_PATH } from "../route"
import { QrCode } from "../ui/qr-code"

const QR_SIZE = 220
const HALF = 4

// D76: shown as two fours, "K7QD-92XM", so it is easy to read out and type.
export function formatLinkCode(code: string): string {
  return `${code.slice(0, HALF)}-${code.slice(HALF)}`
}

type Props = { token: string; fetchFn: typeof fetch; onBack: () => void }

// D76: a QR of /link#<code> for a camera, and the code itself for typing into the iPhone app.
export function LinkDeviceScreen({ token, fetchFn, onBack }: Props): ReactNode {
  const [link, setLink] = useState<LinkCode | null>(null)
  const [error, setError] = useState<ErrorCode | "network" | null>(null)
  const [asked, setAsked] = useState(0)

  useEffect(() => {
    let live = true
    void createLinkCode(token, fetchFn).then((result) => {
      if (!live) return
      if (result.ok) setLink(result.value)
      else setError(result.code)
    })
    return () => {
      live = false
    }
  }, [token, fetchFn, asked])

  return (
    <main className="screen" data-testid="link-device">
      <section className="panel">
        <h1>{LINKING.title}</h1>
        {link === null ? null : (
          <>
            <QrCode text={`${window.location.origin}${LINK_PATH}#${link.code}`} size={QR_SIZE} />
            <p className="link-code" data-testid="link-code">
              {formatLinkCode(link.code)}
            </p>
            <p>{LINKING.scan}</p>
            <p className="link-valid">{LINKING.valid}</p>
          </>
        )}
        {error === null ? null : (
          <p role="alert" className="alert">
            {apiErrorText(error)}
          </p>
        )}
        <button
          type="button"
          className="button"
          onClick={() => {
            // The old code is still valid for a moment, but only the new one is shown.
            setLink(null)
            setError(null)
            setAsked((count) => count + 1)
          }}
          data-testid="new-code"
        >
          {LINKING.newCode}
        </button>
        <button type="button" className="link-button" onClick={onBack} data-testid="link-back">
          {LINKING.back}
        </button>
      </section>
    </main>
  )
}
