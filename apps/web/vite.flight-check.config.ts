import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

// D288: the flight check goes on a public address, so it must never carry the personal words.
const PERSONAL_WORDS = "/src/content/"

function refusePersonalWords(): Plugin {
  return {
    name: "refuse-personal-words",
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== "chunk") continue
        const found = file.moduleIds.find((id) => id.includes(PERSONAL_WORDS))
        if (found !== undefined) this.error(`the flight check may not include ${found}`)
      }
    },
  }
}

export default defineConfig({
  root: "flight-check",
  plugins: [react(), refusePersonalWords()],
  build: { outDir: "dist", emptyOutDir: true },
})
