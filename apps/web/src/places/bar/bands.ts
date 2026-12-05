import "./bar.css"
import type { PlaceBands } from "../place-types"
import { Evening } from "./evening"

// D123: the bar opens with its evening; the other bands come in later pull requests.
export const BANDS: PlaceBands = { evening: Evening }
