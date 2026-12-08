import "./metro.css"
import { placeBand } from "../place-band"
import type { PlaceBands } from "../place-types"
import { tallScene } from "./tall"
import { wideScene } from "./wide"

// D123, D138: the metro's four bands, each drawn wide and, for the phone, tall.
export const BANDS: PlaceBands = {
  morning: placeBand("metro", "morning", wideScene("morning"), tallScene("morning")),
  day: placeBand("metro", "day", wideScene("day"), tallScene("day")),
  evening: placeBand("metro", "evening", wideScene("evening"), tallScene("evening")),
  night: placeBand("metro", "night", wideScene("night"), tallScene("night")),
}
