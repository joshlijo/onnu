import "./tea-hills.css"
import { placeBand } from "../place-band"
import type { PlaceBands } from "../place-types"
import { tallScene } from "./tall"
import { wideScene } from "./wide"

// D123, D138: the tea hills' four bands, each drawn wide and, for the phone, tall.
export const BANDS: PlaceBands = {
  morning: placeBand("tea-hills", "morning", wideScene("morning"), tallScene("morning")),
  day: placeBand("tea-hills", "day", wideScene("day"), tallScene("day")),
  evening: placeBand("tea-hills", "evening", wideScene("evening"), tallScene("evening")),
  night: placeBand("tea-hills", "night", wideScene("night"), tallScene("night")),
}
