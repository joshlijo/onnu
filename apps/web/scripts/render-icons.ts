// D74: renders the app icon SVG to the PNGs the manifest and iOS need, with the Playwright
// Chromium already installed for the e2e game. Fredoka is embedded from @fontsource, so the
// word draws in the app's own font. Run with `pnpm --filter @onnu/web icons`.
import { readFileSync } from "node:fs"
import { chromium } from "@playwright/test"

const WEB_ROOT = new URL("../", import.meta.url)
const SOURCE = new URL("src/icons/app-icon.svg", WEB_ROOT)
const FONT = new URL(
  "node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2",
  WEB_ROOT
)
const OUT_DIR = new URL("public/icons/", WEB_ROOT)

// The maskable icon is the same drawing: everything that matters is in the safe zone.
const ICONS = [
  { file: "icon-192.png", size: 192 },
  { file: "icon-512.png", size: 512 },
  { file: "icon-maskable-512.png", size: 512 },
  { file: "apple-touch-icon-180.png", size: 180 },
]

function pageFor(svg: string, size: number): string {
  const font = readFileSync(FONT).toString("base64")
  return `<!doctype html><html><head><style>
    @font-face { font-family: "Fredoka"; font-weight: 700; src: url(data:font/woff2;base64,${font}) format("woff2"); }
    html, body { margin: 0; }
    svg { display: block; width: ${String(size)}px; height: ${String(size)}px; }
  </style></head><body>${svg}</body></html>`
}

const svg = readFileSync(SOURCE, "utf8")
const browser = await chromium.launch()
try {
  for (const { file, size } of ICONS) {
    const page = await browser.newPage({ viewport: { width: size, height: size } })
    await page.setContent(pageFor(svg, size))
    // Waits for the embedded font, so the word is never drawn in a fallback face.
    await page.waitForFunction("document.fonts.status === 'loaded'")
    await page.screenshot({ path: new URL(file, OUT_DIR).pathname })
    await page.close()
  }
} finally {
  await browser.close()
}
