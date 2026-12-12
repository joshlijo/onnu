import type { ReactNode } from "react"

type Props = {
  name: string
  note: string
  tone: string
  art: ReactNode
  /** What the picture says, for a screen reader, when the words around it do not (D226). */
  spoken?: string | undefined
  onOpen: () => void
}

// D170: a door on the profile to one of the screens behind it.
export function Tile({ name, note, tone, art, spoken, onOpen }: Props): ReactNode {
  return (
    <button type="button" className={`tile ${tone}`} onClick={onOpen}>
      {/* The picture is decoration: the tile is named by its words. */}
      <span className="tile-art" aria-hidden="true">
        {art}
      </span>
      <span>{name}</span>
      {spoken === undefined ? null : <span className="visually-hidden">{spoken}</span>}
      <span className="tile-note">{note}</span>
    </button>
  )
}
