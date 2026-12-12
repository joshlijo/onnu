import type { ReactNode } from "react"
import { Avatar } from "../avatars/avatar"
import type { Mood } from "../avatars/mood"

const SIZE = 56

// D233: you, above your own hand.
export function OwnCharacter({ avatar, mood }: { avatar: string; mood: Mood }): ReactNode {
  return (
    <div className="own-character" data-testid="own-character">
      <Avatar id={avatar} size={SIZE} mood={mood} />
    </div>
  )
}
