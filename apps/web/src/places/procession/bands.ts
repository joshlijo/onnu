import "./procession.css"
import { placeBand } from "../place-band"
import type { PlaceBands } from "../place-types"
import { tallScene } from "./tall"
import { wideScene } from "./wide"

// D123, D138: the procession's four bands, each drawn wide and, for the phone, tall.
export const BANDS: PlaceBands = {
  morning: placeBand("procession", "morning", wideScene("morning"), tallScene("morning")),
  day: placeBand("procession", "day", wideScene("day"), tallScene("day")),
  evening: placeBand("procession", "evening", wideScene("evening"), tallScene("evening")),
  night: placeBand("procession", "night", wideScene("night"), tallScene("night")),
}
