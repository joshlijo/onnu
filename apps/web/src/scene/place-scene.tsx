import type { ReactNode } from "react"
import { Backwater } from "./places/backwater"
import { JungleElephant } from "./places/jungle-elephant"
import { Lighthouse } from "./places/lighthouse"
import { PaddyFields } from "./places/paddy-fields"
import { Palms } from "./places/palms"
import { TeaHills } from "./places/tea-hills"
import type { PlaceId } from "./place-id"
import type { PlaceArtProps, SceneVariant } from "./place-types"
import type { TimeOfDay } from "./time-of-day"

const PLACE_ART: Record<PlaceId, (props: PlaceArtProps) => ReactNode> = {
  palms: Palms,
  lighthouse: Lighthouse,
  backwater: Backwater,
  "tea-hills": TeaHills,
  "jungle-elephant": JungleElephant,
  "paddy-fields": PaddyFields,
}

type Props = { placeId: PlaceId; time: TimeOfDay; variant: SceneVariant }

// D105: one place, drawn for one time of day. The table and a Home row use the same pictures.
export function PlaceScene({ placeId, time, variant }: Props): ReactNode {
  const Art = PLACE_ART[placeId]
  return (
    <span
      className={`place place-${variant}`}
      data-testid="place"
      data-place={placeId}
      data-time={time}
    >
      <Art time={time} variant={variant} />
    </span>
  )
}
