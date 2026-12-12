import { useId, type ReactNode } from "react"
import { AVATAR_ART, AVATAR_IDS, INK, type AvatarId } from "./avatar-art"
import type { Character } from "./character"
import { Body, DISC_PATH, Grain, WHITE } from "./paint"

const VIEW_BOX = "-2 -2 104 104"
const HEAD_PLACE = "translate(13 8) scale(.74)"

export function isAvatarId(id: string): id is AvatarId {
  return AVATAR_IDS.some((known) => known === id)
}

function Painted({ character }: { character: Character }): ReactNode {
  const clip = useId()
  const { disc, shirt, head, rest, wear, wearInHead } = character
  return (
    <>
      <clipPath id={clip}>
        <path d={DISC_PATH} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <path data-part="disc" d={DISC_PATH} fill={disc} />
        <Body shirt={shirt} />
        <g transform={HEAD_PLACE}>
          {head()}
          {rest()}
        </g>
        <g data-part="worn" transform={wearInHead ? HEAD_PLACE : undefined}>
          {wear()}
        </g>
        <Grain />
      </g>
    </>
  )
}

// Decorative: a name always sits beside it. An id this app does not know (from another
// device or an older build) draws a plain ink circle.
export function Avatar({ id, size }: { id: string; size: number }): ReactNode {
  return (
    <svg
      viewBox={VIEW_BOX}
      width={size}
      height={size}
      aria-hidden="true"
      className="avatar"
      data-avatar={id}
    >
      {isAvatarId(id) ? (
        <Painted character={AVATAR_ART[id]} />
      ) : (
        <circle cx="50" cy="53" r="31" fill={WHITE} stroke={INK} strokeWidth="4.7" />
      )}
    </svg>
  )
}
