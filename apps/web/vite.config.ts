import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// D46: the server runs on 8787 in a second terminal; WebSockets go through the same proxy.
const SERVER_ORIGIN = "http://localhost:8787"

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": { target: SERVER_ORIGIN, ws: true },
    },
  },
})
