import type { ReactNode } from "react"
import { Avatar } from "../avatars/avatar"

// Larger than any screen draws it; wide.css sets the size it is shown at.
const DRAWN_SIZE = 340

// The character you are picking, drawn large beside the choices. Decorative: the form says
// the same name and avatar, so a screen reader skips it.
export function YouPanel({ name, avatar }: { name: string; avatar: string }): ReactNode {
  return (
    <div className="you-panel" aria-hidden="true">
      <Avatar id={avatar} size={DRAWN_SIZE} />
      <span>{name}</span>
    </div>
  )
}
