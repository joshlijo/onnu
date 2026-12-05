import "./filter-coffee.css"
import type { PlaceBands } from "../place-types"
import { coffeeBand } from "./coffee-band"
import { DAY } from "./day"
import { EVENING } from "./evening"
import { MORNING } from "./morning"
import { NIGHT } from "./night"

// D123: the filter coffee's four bands.
export const BANDS: PlaceBands = {
  morning: coffeeBand("morning", MORNING),
  day: coffeeBand("day", DAY),
  evening: coffeeBand("evening", EVENING),
  night: coffeeBand("night", NIGHT),
}
