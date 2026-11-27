// Checks the deployed spike over real WebSockets.
// Usage: node scripts/check-deployed.mjs https://onnu-spike.<subdomain>.workers.dev [--long]
// Prints one PASS or FAIL line per check and exits 1 on any FAIL.
// --long adds a check that a 5-minute alarm wakes the object after it has sat idle with
// nobody connected (long enough that Cloudflare has likely unloaded it). About 6 minutes.

const WAIT_TIMEOUT_MS = 30_000
const ALARM_DELAY_MS = 5000
const AWAY_WAIT_MS = 20_000
const LONG_ALARM_DELAY_MS = 300_000
const LONG_WAIT_MS = 330_000

const args = process.argv.slice(2)
const long = args.includes("--long")
const baseUrl = args.find((arg) => arg !== "--long")
if (baseUrl === undefined || !baseUrl.startsWith("https://")) {
  console.error(
    "usage: node scripts/check-deployed.mjs https://onnu-spike.<subdomain>.workers.dev [--long]"
  )
  process.exit(2)
}
const socketBase = baseUrl.replace(/^https:/, "wss:").replace(/\/$/, "")

let failures = 0

function report(name, passed, detail) {
  if (!passed) failures += 1
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`)
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Opens a socket and buffers every message, so none is missed between waits.
function connect(path) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`${socketBase}${path}`)
    const buffered = []
    const waiters = []
    socket.addEventListener("message", (event) => {
      const text = String(event.data)
      const waiter = waiters.shift()
      if (waiter) waiter(text)
      else buffered.push(text)
    })
    const timer = setTimeout(
      () => reject(new Error(`timed out connecting to ${path}`)),
      WAIT_TIMEOUT_MS
    )
    socket.addEventListener("error", () => {
      clearTimeout(timer)
      reject(new Error(`could not connect to ${path}`))
    })
    socket.addEventListener("open", () => {
      clearTimeout(timer)
      const next = () => {
        const ready = buffered.shift()
        if (ready !== undefined) return Promise.resolve(ready)
        return new Promise((resolveNext, rejectNext) => {
          const waitTimer = setTimeout(() => {
            waiters.splice(waiters.indexOf(onMessage), 1)
            rejectNext(new Error("timed out waiting for a message"))
          }, WAIT_TIMEOUT_MS)
          const onMessage = (text) => {
            clearTimeout(waitTimer)
            resolveNext(text)
          }
          waiters.push(onMessage)
        })
      }
      resolve({ socket, next })
    })
  })
}

async function expectMessage(name, client, expected) {
  try {
    const text = await client.next()
    report(name, text === expected, text === expected ? "" : `got ${text}`)
  } catch (error) {
    report(name, false, error.message)
  }
}

async function checkLive() {
  const client = await connect(`/live-${Date.now()}`)
  client.socket.send("hello")
  await expectMessage("live: echo over a WebSocket", client, "echo:hello")
  client.socket.send(`alarm:${ALARM_DELAY_MS}`)
  await expectMessage("live: alarm set", client, "alarm-set")
  await expectMessage("live: alarm fired on the open socket", client, "alarm-fired")
  client.socket.close()
}

async function checkAway() {
  const room = `/away-${Date.now()}`
  const first = await connect(room)
  first.socket.send(`alarm:${ALARM_DELAY_MS}`)
  await expectMessage("away: alarm set", first, "alarm-set")
  first.socket.close()
  console.log(`      waiting ${AWAY_WAIT_MS / 1000} s with nobody connected`)
  await sleep(AWAY_WAIT_MS)
  const second = await connect(room)
  second.socket.send("status")
  await expectMessage("away: alarm fired while nobody was connected", second, '{"alarms":1}')
  second.socket.close()
}

async function checkLongAway() {
  const room = `/long-${Date.now()}`
  const first = await connect(room)
  first.socket.send(`alarm:${LONG_ALARM_DELAY_MS}`)
  await expectMessage("long: 5-minute alarm set", first, "alarm-set")
  first.socket.close()
  console.log(`      waiting ${LONG_WAIT_MS / 1000} s with nobody connected`)
  await sleep(LONG_WAIT_MS)
  const second = await connect(room)
  second.socket.send("status")
  await expectMessage("long: alarm woke the idle object", second, '{"alarms":1}')
  second.socket.close()
}

const checks = [
  ["live", checkLive],
  ["away", checkAway],
]
if (long) checks.push(["long", checkLongAway])

for (const [name, check] of checks) {
  try {
    await check()
  } catch (error) {
    report(`${name}: connect`, false, error.message)
  }
}

process.exit(failures === 0 ? 0 : 1)
