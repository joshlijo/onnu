import type { ReactNode } from "react"
import type { Card as CardData } from "@onnu/rules"
import { Card } from "../cards/card"
import { CARD_LINES, PROFILE } from "../content/profile"
import { ScreenHeader } from "../ui/screen-header"

type SignatureCard = Exclude<CardData, { kind: "number" }>

// D172, D203, D269: the three colour cards, then the six wilds.
const ALBUM: readonly SignatureCard[] = [
  { id: "album-poda", kind: "poda", colour: "red" },
  { id: "album-thirumbu", kind: "thirumbu", colour: "blue" },
  { id: "album-konjo", kind: "konjo", colour: "green" },
  { id: "album-rainbow-da", kind: "rainbow-da" },
  { id: "album-neraiya", kind: "neraiya" },
  { id: "album-addi-venuma", kind: "addi-venuma" },
  { id: "album-kovam", kind: "kovam" },
  { id: "album-unmaiya", kind: "unmaiya" },
  { id: "album-swap", kind: "swap" },
]

export function CardAlbumScreen({ onBack }: { onBack: () => void }): ReactNode {
  return (
    <main className="profile" data-testid="album">
      <ScreenHeader title={PROFILE.album} onBack={onBack} />
      <ul className="album">
        {ALBUM.map((card) => (
          <li key={card.id}>
            <Card card={card} size="small" />
            <p>{CARD_LINES[card.kind]}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
