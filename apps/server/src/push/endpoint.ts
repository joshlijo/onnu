// D70: the server only ever posts to a known push service, so a subscription cannot point
// it at an arbitrary URL.
const EXACT_HOSTS: ReadonlySet<string> = new Set([
  "fcm.googleapis.com",
  "updates.push.services.mozilla.com",
])
const HOST_SUFFIXES = [".push.apple.com", ".notify.windows.com"]

export function isPushEndpoint(url: string): boolean {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return false
  }
  if (parsed.protocol !== "https:" || parsed.port !== "" || parsed.username !== "") return false
  const host = parsed.hostname
  return EXACT_HOSTS.has(host) || HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
}
