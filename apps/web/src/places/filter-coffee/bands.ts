import "./filter-coffee.css"
import type { PlaceBands } from "../place-types"
import { coffeeBand } from "./coffee-band"
import { DAY } from "./day"
import { EVENING } from "./evening"
import { MORNING } from "./morning"
import { NIGHT } from "./night"
import { DAY_TALL } from "./tall-day"
import { EVENING_TALL } from "./tall-evening"
import { MORNING_TALL } from "./tall-morning"
import { NIGHT_TALL } from "./tall-night"

// D123, D138: the filter coffee's four bands, each drawn wide and, for the phone, tall.
export const BANDS: PlaceBands = {
  morning: coffeeBand("morning", MORNING, MORNING_TALL),
  day: coffeeBand("day", DAY, DAY_TALL),
  evening: coffeeBand("evening", EVENING, EVENING_TALL),
  night: coffeeBand("night", NIGHT, NIGHT_TALL),
}
