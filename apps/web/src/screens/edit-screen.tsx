import { useState, type ReactNode, type SubmitEvent } from "react"
import type { EditMeBody, ErrorCode, Me } from "@onnu/protocol"
import type { ApiResult } from "../api"
import { AVATAR_IDS, type AvatarId } from "../avatars/avatar-art"
import { EDIT } from "../content/profile"
import { apiErrorText } from "../room/error-text"
import { AvatarPicker } from "../ui/avatar-picker"
import { ScreenHeader } from "../ui/screen-header"

type Props = {
  me: Me
  save: (change: EditMeBody) => Promise<ApiResult<Me>>
  onSaved: (me: Me) => void
  onBack: () => void
  onUnknownToken: () => void
}

// D174: your name and avatar, changed everywhere. D175: and what you call your partner.
export function EditScreen({ me, save, onSaved, onBack, onUnknownToken }: Props): ReactNode {
  const [name, setName] = useState(me.name)
  const [avatar, setAvatar] = useState<AvatarId>(
    () => AVATAR_IDS.find((id) => id === me.avatar) ?? AVATAR_IDS[0]
  )
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<ErrorCode | "network" | null>(null)
  const [petName, setPetName] = useState(me.pair?.youCall ?? "")
  const trimmed = name.trim()
  const pet = me.pair === null ? null : petName.trim()
  const blank = trimmed === "" || pet === ""

  async function submit(event: SubmitEvent): Promise<void> {
    event.preventDefault()
    if (blank || sending) return
    setSending(true)
    setError(null)
    const result = await save({ name: trimmed, avatar, petName: pet })
    setSending(false)
    if (result.ok) onSaved(result.value)
    else if (result.code === "unknown_token") onUnknownToken()
    else setError(result.code)
  }

  return (
    <main className="profile" data-testid="edit">
      <ScreenHeader title={EDIT.title} onBack={onBack} />
      <form className="edit-form" onSubmit={(event) => void submit(event)}>
        <label className="field">
          {EDIT.name}
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value)
            }}
          />
        </label>
        {me.pair === null ? null : (
          <label className="field">
            {EDIT.petName(me.pair.partnerName)}
            <input
              value={petName}
              onChange={(event) => {
                setPetName(event.target.value)
              }}
            />
          </label>
        )}
        <AvatarPicker legend={EDIT.avatar} value={avatar} onChange={setAvatar} />
        {error === null ? null : (
          <p role="alert" className="alert">
            {apiErrorText(error)}
          </p>
        )}
        <button
          type="submit"
          className="button edit-save"
          disabled={blank || sending}
          data-testid="save-me"
        >
          {EDIT.save}
        </button>
      </form>
    </main>
  )
}
