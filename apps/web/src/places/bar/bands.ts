import "./bar.css"
import type { PlaceBands } from "../place-types"
import { barBand } from "./bar-band"
import { DayTable } from "./day"
import { EveningTable } from "./evening"
import { MorningTable } from "./morning"
import { NightTable } from "./night"

// D123, D132: the Saturday bar seated on the floor, in all four bands.
export const BANDS: PlaceBands = {
  morning: barBand("morning", MorningTable),
  day: barBand("day", DayTable),
  evening: barBand("evening", EveningTable),
  night: barBand("night", NightTable),
}
