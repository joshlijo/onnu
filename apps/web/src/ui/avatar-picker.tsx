import type { ReactNode } from "react"
import { Avatar } from "../avatars/avatar"
import { AVATAR_IDS, type AvatarId } from "../avatars/avatar-art"

const AVATAR_SIZE = 56

type Props = { legend: string; value: AvatarId; onChange: (id: AvatarId) => void }

// D58: the grid of avatars, on the name screen and on Edit.
export function AvatarPicker({ legend, value, onChange }: Props): ReactNode {
  return (
    <fieldset className="avatar-grid">
      <legend>{legend}</legend>
      {AVATAR_IDS.map((id) => (
        <label key={id} className="avatar-choice">
          <input
            type="radio"
            name="avatar"
            aria-label={id}
            checked={value === id}
            onChange={() => {
              onChange(id)
            }}
          />
          <Avatar id={id} size={AVATAR_SIZE} />
        </label>
      ))}
    </fieldset>
  )
}
