// D79: makes the VAPID key pair. By default the private key goes on stdin straight into
// `wrangler secret put`, so it is never printed; only the public key is shown, for
// wrangler.jsonc. With --dev both keys go into the git-ignored local vars file instead.
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const DEV_VARS = fileURLToPath(new URL("../.dev.vars", import.meta.url))
const PRIVATE_NAME = "VAPID_PRIVATE_KEY"
const PUBLIC_NAME = "VAPID_PUBLIC_KEY"
const OWNER_ONLY = 0o600

function base64url(bytes: ArrayBuffer): string {
  return Buffer.from(bytes).toString("base64url")
}

async function makeKeys(): Promise<{ privateJwk: string; publicKey: string }> {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ])
  const { kty, crv, d, x, y } = await crypto.subtle.exportKey("jwk", pair.privateKey)
  const publicKey = base64url(await crypto.subtle.exportKey("raw", pair.publicKey))
  return { privateJwk: JSON.stringify({ kty, crv, d, x, y }), publicKey }
}

function isVapidLine(line: string): boolean {
  return line.startsWith(`${PRIVATE_NAME}=`) || line.startsWith(`${PUBLIC_NAME}=`)
}

// Replaces only the two VAPID lines and keeps every other line as it was.
function writeDevVars(privateJwk: string, publicKey: string): void {
  const kept = existsSync(DEV_VARS)
    ? readFileSync(DEV_VARS, "utf8")
        .split("\n")
        .filter((line) => line !== "" && !isVapidLine(line))
    : []
  // Single quotes keep the JWK's double quotes literal.
  const lines = [...kept, `${PRIVATE_NAME}='${privateJwk}'`, `${PUBLIC_NAME}=${publicKey}`]
  writeFileSync(DEV_VARS, `${lines.join("\n")}\n`, { mode: OWNER_ONLY })
}

const { privateJwk, publicKey } = await makeKeys()
if (process.argv.includes("--dev")) {
  writeDevVars(privateJwk, publicKey)
  process.stdout.write(`Wrote ${PRIVATE_NAME} and ${PUBLIC_NAME} to the local vars file\n`)
} else {
  const result = spawnSync("pnpm", ["exec", "wrangler", "secret", "put", PRIVATE_NAME], {
    input: privateJwk,
    stdio: ["pipe", "inherit", "inherit"],
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
  process.stdout.write(`Paste into wrangler.jsonc vars.${PUBLIC_NAME}:\n${publicKey}\n`)
}
