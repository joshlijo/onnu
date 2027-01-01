import { HTTP_NOT_FOUND } from "./http-common"

const ASSET_PATH = "/assets/"
const PAGE_TYPE = "text/html"

export function isAssetPath(url: string): boolean {
  return new URL(url).pathname.startsWith(ASSET_PATH)
}

// D287: files under /assets/ are kept for a year. A missing one would come back as the app's page
// (D45) with that same year on it, and a phone that asked while a deploy was spreading would keep
// the wrong answer. No file there is a page, so a page means the file is missing.
export async function assetFile(
  request: Request,
  assets: Pick<Fetcher, "fetch">
): Promise<Response> {
  const response = await assets.fetch(request)
  if (!(response.headers.get("Content-Type") ?? "").startsWith(PAGE_TYPE)) return response
  return new Response(null, {
    status: HTTP_NOT_FOUND,
    headers: { "Cache-Control": "no-store" },
  })
}
