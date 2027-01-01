import "@fontsource/fredoka/600.css"
import "@fontsource/fredoka/700.css"
import "@fontsource/nothing-you-could-do/400.css"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./app"
import { pointManifest } from "./manifest-link"
import { browserPlatform, isIos } from "./platform"
import { seedBackStack } from "./route"
import { registerServiceWorker } from "./sw/register"
import "./cards/card-tokens.css"
import "./avatars/avatar.css"
import "./styles/base.css"
import "./styles/home.css"
import "./styles/profile.css"
import "./styles/room.css"
import "./styles/scene-check.css"
import "./styles/score.css"
import "./styles/welcome.css"
import "./styles/wide.css"
import "./table/table.css"
import "./table/opponent-chip.css"
import "./table/chappal-marker.css"
import "./table/deal-layer.css"
import "./table/direction-badge.css"
import "./table/hand.css"
import "./table/own-character.css"
import "./table/pair-wild.css"
import "./table/piles.css"
import "./table/result.css"
import "./table/swap-picker.css"
import "./places/movers.css"
import "./ui/corner-menu.css"

// D93: before anything renders, so the browser reads the right manifest for an install.
pointManifest(document, isIos(navigator))

// D238: before anything renders, so the first route already has its pages behind it.
seedBackStack()

// D190: also before anything renders, so the browser's offer to install is not missed.
const platform = browserPlatform()

const root = document.getElementById("root")
if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <App platform={platform} />
    </StrictMode>
  )
}

// D73: only the built app has /sw.js; the dev server never registers one.
if (import.meta.env.PROD) registerServiceWorker(navigator.serviceWorker)
