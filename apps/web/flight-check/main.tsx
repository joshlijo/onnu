import { createRoot } from "react-dom/client"
import "../src/places/movers.css"
import "../src/places/bar/bar.css"
import "./flight-check.css"
import { FlightCheck } from "./flight-check"

const root = document.getElementById("root")
if (root !== null) createRoot(root).render(<FlightCheck />)
