import { useState, type ReactNode, type SubmitEvent } from "react"
import type { ErrorCode, PlayerCreated } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { LINKING } from "../content/linking"
import { apiErrorText } from "../room/error-text"

type Props = {
  redeem: (code: string) => Promise<ApiResult<PlayerCreated>>
  onLinked: (token: string) => void
  onCancel: () => void
}

// D76: the typed path, which is what reaches an installed iPhone app (its camera opens Safari).
export function CodeForm({ redeem, onLinked, onCancel }: Props): ReactNode {
  const [code, setCode] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<ErrorCode | "network" | null>(null)

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    if (code.trim() === "" || sending) return
    setSending(true)
    setError(null)
    const result = await redeem(code.trim())
    setSending(false)
    if (result.ok) onLinked(result.value.token)
    else setError(result.code)
  }

  return (
    <main className="screen" data-testid="code-form">
      <form className="panel" onSubmit={(event) => void submit(event)}>
        <label className="field">
          {LINKING.codeLabel}
          <input
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
            }}
            autoCapitalize="characters"
            autoComplete="one-time-code"
            autoFocus
            data-testid="code-input"
          />
        </label>
        {error === null ? null : (
          <p role="alert" className="alert">
            {apiErrorText(error)}
          </p>
        )}
        <button
          type="submit"
          className="button"
          disabled={code.trim() === "" || sending}
          data-testid="code-submit"
        >
          {LINKING.useCode}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          {LINKING.newPlayer}
        </button>
      </form>
    </main>
  )
}
