// D93: the manifest with start_url "/", so an install outside iOS opens on Home.
export const APP_MANIFEST_PATH = "/manifest-app.webmanifest"

// iOS keeps index.html's manifest, which has no start_url, so her iPhone app still opens the
// room link she added it from (C11, D75). With no link, or on any failure, nothing changes.
export function pointManifest(doc: Document, ios: boolean): void {
  if (ios) return
  doc.querySelector('link[rel="manifest"]')?.setAttribute("href", APP_MANIFEST_PATH)
}
