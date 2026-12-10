import type { ServerErrorCode } from "./errors"

// D35: returned once by POST /api/players. The token is never shown again.
export type PlayerCreated = { playerId: string; token: string }

// D175: the player joined to you by the welcome link.
export type Pair = {
  partnerId: string
  // Their real name.
  partnerName: string
  // What you see for them, and what they see for you.
  youCall: string
  theyCall: string
  // D178: true only for the one who opened the link.
  hasNote: boolean
}

// GET /api/me, and what PUT /api/me answers.
export type Me = { id: string; name: string; avatar: string; pair: Pair | null }

// PUT /api/me (D174, D175). A null pet name leaves it as it is.
export type EditMeBody = { name: string; avatar: string; petName: string | null }

// POST /api/rooms (D36).
export type RoomCreated = { roomId: string }

// Every HTTP failure body.
export type HttpError = { code: ServerErrorCode }

// GET /api/push-key (D72, A13): the VAPID public key, base64url of its raw point.
export type PushKey = { publicKey: string }

// PUT /api/push (D70): the browser's PushSubscription.toJSON(), without expirationTime.
export type PushSubscriptionBody = { endpoint: string; keys: { p256dh: string; auth: string } }

// POST /api/link-codes (D76): shown once on the first device, as a QR and as 4-4 text.
export type LinkCode = { code: string; expiresAt: number }

// POST /api/devices (D76): the code typed or scanned on the new device.
export type DeviceBody = { code: string }

// GET /api/games (D91, D92): one row per open room the caller is in. `members` leaves the
// caller out; `turnId` and `turnName` are set only while a game is being played. The ids let
// the app show a pet name (D195).
export type GameStatus = "your-turn" | "their-turn" | "lobby" | "watching"
export type GameSummary = {
  roomId: string
  members: { id: string; name: string; avatar: string }[]
  status: GameStatus
  turnId: string | null
  turnName: string | null
}
export type GamesList = { games: GameSummary[] }

// GET /api/score (D179, D180): one card per set of players. `players[0]` is the caller.
export type ScorePlayer = { id: string; name: string; avatar: string; wins: number }
export type ScoreCard = { players: ScorePlayer[]; streak: number; since: number }
export type FunStats = { biggestStack: number; mostDrawn: number; timesCaught: number }
// `stats` are the first card's (D213); `partnerAvatar` is for the empty tile (D216).
export type Score = { cards: ScoreCard[]; stats: FunStats; partnerAvatar: string | null }

// POST /api/welcome (D176): the key and a link code from the sender's profile.
export type WelcomeKeyBody = { key: string; code: string }
// The path of the new link, "/hi#<token>".
export type WelcomeLink = { path: string }
// POST /api/welcome/check (D177, D193): is this link still open to this device?
export type WelcomeCheckBody = { token: string; claim: string }
// POST /api/welcome/accept (D177). `senderCalls` is what the sender sees for the new player,
// `guestCalls` what the new player sees for the sender (D175).
export type WelcomeAcceptBody = WelcomeCheckBody & {
  name: string
  avatar: string
  senderCalls: string
  guestCalls: string
}
export type WelcomeAccepted = PlayerCreated & { roomId: string }
