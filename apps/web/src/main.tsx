import "@fontsource/fredoka/600.css"
import "@fontsource/fredoka/700.css"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./app"
import "./cards/card-tokens.css"
import "./styles/base.css"
import "./styles/room.css"
import "./table/table.css"
import "./table/hand.css"
import "./table/result.css"
import "./scene/scene.css"

const root = document.getElementById("root")
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
