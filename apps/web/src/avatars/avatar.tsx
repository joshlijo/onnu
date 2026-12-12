import { useId, type ReactNode } from "react"
import { AVATAR_ART, AVATAR_IDS, type AvatarId } from "./avatar-art"
import type { Character } from "./character"
import { Confetti, PartyHat, Sparks, Zs } from "./extras"
import type { Mood } from "./mood"
import { Body, DISC_PATH, Grain, INK, WHITE } from "./paint"

const VIEW_BOX = "-2 -2 104 104"
const HEAD_PLACE = "translate(13 8) scale(.74)"
const SLEEP_DISC = "#8c8a99"

export function isAvatarId(id: string): id is AvatarId {
  return AVATAR_IDS.some((known) => known === id)
}

function Painted({ character, mood }: { character: Character; mood: Mood }): ReactNode {
  const clip = useId()
  const { disc, shirt, head, rest, moodFace, wear, hat, wearInHead } = character
  const party = mood === "party"
  return (
    <>
      <clipPath id={clip}>
        <path d={DISC_PATH} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <path data-part="disc" d={DISC_PATH} fill={mood === "asleep" ? SLEEP_DISC : disc} />
        <Body shirt={shirt} />
        <g transform={HEAD_PLACE}>
          {head()}
          {mood === "waiting" ? rest() : moodFace(mood)}
        </g>
        {party && hat ? null : (
          <g data-part="worn" transform={wearInHead ? HEAD_PLACE : undefined}>
            {wear()}
          </g>
        )}
        {party ? (
          <>
            <g transform={HEAD_PLACE}>
              <PartyHat />
            </g>
            <Confetti />
          </>
        ) : null}
        {mood === "asleep" ? <Zs /> : null}
        {mood === "eager" ? <Sparks /> : null}
        <Grain />
      </g>
    </>
  )
}

// Decorative: a name always sits beside it. An id this app does not know (from another
// device or an older build) draws a plain ink circle.
export function Avatar({
  id,
  size,
  mood = "waiting",
}: {
  id: string
  size: number
  mood?: Mood
}): ReactNode {
  return (
    <svg
      viewBox={VIEW_BOX}
      width={size}
      height={size}
      aria-hidden="true"
      className={mood === "eager" && isAvatarId(id) ? "avatar avatar-hop" : "avatar"}
      data-avatar={id}
      data-mood={mood}
    >
      {isAvatarId(id) ? (
        <Painted character={AVATAR_ART[id]} mood={mood} />
      ) : (
        <circle cx="50" cy="53" r="31" fill={WHITE} stroke={INK} strokeWidth="4.7" />
      )}
    </svg>
  )
}
