import { useState, type SubmitEvent, type ReactNode } from "react"
import type { ErrorCode, Me, PlayerCreated } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { AVATAR_IDS, type AvatarId } from "../avatars/avatar-art"
import { LINKING } from "../content/linking"
import { apiErrorText } from "../room/error-text"
import { AvatarPicker } from "../ui/avatar-picker"
import { YouPanel } from "../ui/you-panel"
import { CodeForm } from "./code-form"

type Props = {
  create: (name: string, avatar: AvatarId) => Promise<ApiResult<PlayerCreated>>
  onReady: (token: string, me: Me) => void
  // D76: link this device to an existing player instead of making a new one.
  redeem?: (code: string) => Promise<ApiResult<PlayerCreated>>
  onLinked?: (token: string) => void
  // A failed /link visit lands here with its reason (D76).
  initialError?: ErrorCode | "network" | null
}

// D16: a name and an avatar, once per device.
export function IdentityScreen({
  create,
  onReady,
  redeem,
  onLinked,
  initialError = null,
}: Props): ReactNode {
  const [name, setName] = useState("")
  const [avatar, setAvatar] = useState<AvatarId>(AVATAR_IDS[0])
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<ErrorCode | "network" | null>(initialError)
  const [typingCode, setTypingCode] = useState(false)
  const trimmed = name.trim()

  if (typingCode && redeem !== undefined && onLinked !== undefined) {
    return (
      <CodeForm
        redeem={redeem}
        onLinked={onLinked}
        onCancel={() => {
          setTypingCode(false)
        }}
      />
    )
  }

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    if (trimmed === "" || sending) return
    setSending(true)
    setError(null)
    const result = await create(trimmed, avatar)
    setSending(false)
    if (result.ok) {
      onReady(result.value.token, {
        id: result.value.playerId,
        name: trimmed,
        avatar,
        pair: null,
      })
    } else setError(result.code)
  }

  return (
    <main className="profile naming" data-testid="identity">
      <h1>Onnu</h1>
      <form className="edit-form two-up" onSubmit={(event) => void submit(event)}>
        <YouPanel name={trimmed} avatar={avatar} />
        <div className="two-up-fields">
          <label className="field">
            Your name
            <input
              value={name}
              onChange={(event) => {
                setName(event.target.value)
              }}
              autoFocus
            />
          </label>
          <AvatarPicker legend="Pick an avatar" value={avatar} onChange={setAvatar} />
          {error === null ? null : (
            <p role="alert" className="alert">
              {apiErrorText(error)}
            </p>
          )}
          <button
            type="submit"
            className="button edit-save"
            disabled={trimmed === "" || sending}
            data-testid="identity-continue"
          >
            Continue
          </button>
          {redeem === undefined ? null : (
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setTypingCode(true)
              }}
              data-testid="have-code"
            >
              {LINKING.haveCode}
            </button>
          )}
        </div>
      </form>
    </main>
  )
}
