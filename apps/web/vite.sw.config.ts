import { defineConfig } from "vite"

// D73, A13: the service worker on its own, as one self-contained classic script at /sw.js.
// A second entry of the app build could split shared code into a chunk the worker would
// have to import, which only a module worker can do.
export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: false,
    lib: {
      entry: "src/sw/sw.ts",
      formats: ["iife"],
      name: "onnuServiceWorker",
      fileName: () => "sw.js",
    },
  },
})
