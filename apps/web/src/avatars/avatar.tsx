import type { ReactNode } from "react"
import { AVATAR_ART, AVATAR_IDS, INK, type AvatarId } from "./avatar-art"

const VIEW_BOX = "0 0 64 64"

export function isAvatarId(id: string): id is AvatarId {
  return AVATAR_IDS.some((known) => known === id)
}

// Decorative: a name always sits beside it. An id this app does not know (from another
// device or an older build) draws a plain ink circle.
export function Avatar({ id, size }: { id: string; size: number }): ReactNode {
  return (
    <svg viewBox={VIEW_BOX} width={size} height={size} aria-hidden="true" className="avatar">
      {isAvatarId(id) ? (
        AVATAR_ART[id]()
      ) : (
        <circle cx="32" cy="34" r="20" fill="#ffffff" stroke={INK} strokeWidth="3" />
      )}
    </svg>
  )
}
