import "./beach.css"
import type { PlaceBands } from "../place-types"
import { placeBand } from "../place-band"
import { DAY } from "./day"
import { EVENING } from "./evening"
import { MORNING } from "./morning"
import { NIGHT } from "./night"
import { DAY_TALL } from "./tall-day"
import { EVENING_TALL } from "./tall-evening"
import { MORNING_TALL } from "./tall-morning"
import { NIGHT_TALL } from "./tall-night"

// D123, D138: the beach's four bands, each drawn wide and, for the phone, tall.
export const BANDS: PlaceBands = {
  morning: placeBand("beach", "morning", MORNING, MORNING_TALL),
  day: placeBand("beach", "day", DAY, DAY_TALL),
  evening: placeBand("beach", "evening", EVENING, EVENING_TALL),
  night: placeBand("beach", "night", NIGHT, NIGHT_TALL),
}
