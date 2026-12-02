import "@fontsource/fredoka/600.css"
import "@fontsource/fredoka/700.css"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./app"
import { registerServiceWorker } from "./sw/register"
import "./cards/card-tokens.css"
import "./styles/base.css"
import "./styles/room.css"
import "./table/table.css"
import "./table/hand.css"
import "./table/result.css"
import "./scene/scene.css"
import "./ui/corner-menu.css"

const root = document.getElementById("root")
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}

// D73: only the built app has /sw.js; the dev server never registers one.
if (import.meta.env.PROD) registerServiceWorker(navigator.serviceWorker)
