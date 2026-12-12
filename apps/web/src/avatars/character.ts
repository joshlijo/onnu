import type { ReactNode } from "react"

/** One animal, in the drawing source's layers (docs/mockups/avatars/art.js). */
export type Character = {
  disc: string
  /** The body's colour and its shaded side. */
  shirt: readonly [string, string]
  head: () => ReactNode
  /** The resting face: eyes, nose, mouth and blush. */
  rest: () => ReactNode
  wear: () => ReactNode
  /** Whether what is worn is in head coordinates and moves with the head. */
  wearInHead: boolean
}
