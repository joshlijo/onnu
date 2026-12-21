import { readFileSync } from "node:fs"
import { resolve } from "node:path"

// Vitest blanks css imports, so the stylesheets are read as text. happy-dom does no layout, so
// the tests pin the rules; the sizes themselves are measured in a real browser.
export const read = (path: string): string => readFileSync(resolve(process.cwd(), path), "utf8")

// The text of one media block, from its query to its closing brace at column 0.
export const block = (css: string, query: string): string => {
  const start = css.indexOf(`@media ${query}`)
  if (start === -1) return ""
  const end = css.indexOf("\n}", start)
  return css.slice(start, end)
}
