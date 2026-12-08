import "./big-temple.css"
import { placeBand } from "../place-band"
import type { PlaceBands } from "../place-types"
import { tallScene } from "./tall"
import { wideScene } from "./wide"

// D123, D138: the Big Temple's four bands, each drawn wide and, for the phone, tall.
export const BANDS: PlaceBands = {
  morning: placeBand("big-temple", "morning", wideScene("morning"), tallScene("morning")),
  day: placeBand("big-temple", "day", wideScene("day"), tallScene("day")),
  evening: placeBand("big-temple", "evening", wideScene("evening"), tallScene("evening")),
  night: placeBand("big-temple", "night", wideScene("night"), tallScene("night")),
}
