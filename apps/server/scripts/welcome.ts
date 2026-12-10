// D176: makes a welcome link. It asks for the site, the WELCOME_KEY secret and a link code
// from your profile. Nothing is taken as an argument, so the key never lands in the shell's
// history, and the key is never printed.
import { createInterface } from "node:readline"
import { Writable } from "node:stream"

const LOCAL_HOSTS = ["localhost", "127.0.0.1"]
const CREATED = 201

// What readline echoes goes through here, so a secret can be typed unseen.
let hidden = false
const echo = new Writable({
  write(chunk: Buffer, _encoding, done) {
    if (!hidden) process.stdout.write(chunk)
    done()
  },
})

function stop(message: string): never {
  process.stderr.write(`${message}\n`)
  process.exit(1)
}

// The key goes only over https, or to a server on this machine.
function siteOrigin(input: string): string {
  const url = URL.canParse(input) ? new URL(input) : null
  const safe = url?.protocol === "https:" || LOCAL_HOSTS.includes(url?.hostname ?? "")
  if (url === null || !safe) stop("The site needs to look like https://...")
  return url.origin
}

if (process.argv.length > 2) stop("This command takes no arguments; it asks for what it needs.")

const lines = createInterface({
  input: process.stdin,
  output: echo,
  terminal: process.stdin.isTTY,
})
const answers = lines[Symbol.asyncIterator]()

async function ask(prompt: string, secret = false): Promise<string> {
  process.stdout.write(prompt)
  hidden = secret
  const answer = await answers.next()
  hidden = false
  if (secret) process.stdout.write("\n")
  return answer.done === true ? "" : answer.value.trim()
}

const site = siteOrigin(await ask("Site (https://...): "))
const key = await ask("WELCOME_KEY (not shown): ", true)
const code = await ask("Link code from your profile, Link a device: ")
lines.close()

const response = await fetch(`${site}/api/welcome`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ key, code }),
}).catch(() => stop(`Could not reach ${site}`))
const body: unknown = await response.json().catch(() => null)
const record = typeof body === "object" && body !== null ? body : {}
if (response.status !== CREATED || !("path" in record) || typeof record.path !== "string") {
  const reason = "code" in record ? String(record.code) : `status ${String(response.status)}`
  stop(`No link: ${reason}`)
}
process.stdout.write(`${site}${record.path}\n`)
