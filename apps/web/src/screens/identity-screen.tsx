import { useState, type SubmitEvent, type ReactNode } from "react"
import type { ErrorCode, Me, PlayerCreated } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { Avatar } from "../avatars/avatar"
import { AVATAR_IDS, type AvatarId } from "../avatars/avatar-art"
import { apiErrorText } from "../room/error-text"

const AVATAR_SIZE = 56

type Props = {
  create: (name: string, avatar: AvatarId) => Promise<ApiResult<PlayerCreated>>
  onReady: (token: string, me: Me) => void
}

// D16: a name and an avatar, once per device.
export function IdentityScreen({ create, onReady }: Props): ReactNode {
  const [name, setName] = useState("")
  const [avatar, setAvatar] = useState<AvatarId>(AVATAR_IDS[0])
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<ErrorCode | "network" | null>(null)
  const trimmed = name.trim()

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    if (trimmed === "" || sending) return
    setSending(true)
    setError(null)
    const result = await create(trimmed, avatar)
    setSending(false)
    if (result.ok) onReady(result.value.token, { id: result.value.playerId, name: trimmed, avatar })
    else setError(result.code)
  }

  return (
    <main className="screen" data-testid="identity">
      <form className="panel" onSubmit={(event) => void submit(event)}>
        <h1>Onnu</h1>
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
        <fieldset className="avatar-grid">
          <legend>Pick an avatar</legend>
          {AVATAR_IDS.map((id) => (
            <label key={id} className="avatar-choice">
              <input
                type="radio"
                name="avatar"
                aria-label={id}
                checked={avatar === id}
                onChange={() => {
                  setAvatar(id)
                }}
              />
              <Avatar id={id} size={AVATAR_SIZE} />
            </label>
          ))}
        </fieldset>
        {error === null ? null : (
          <p role="alert" className="alert">
            {apiErrorText(error)}
          </p>
        )}
        <button
          type="submit"
          className="button"
          disabled={trimmed === "" || sending}
          data-testid="identity-continue"
        >
          Continue
        </button>
      </form>
    </main>
  )
}
