// Sizes from D35 and D36: a 128-bit id and a 256-bit token, both base64url.
export const ID_BYTES = 16
export const TOKEN_BYTES = 32
export const ROOM_ID_PATTERN = /^[A-Za-z0-9_-]{22}$/

// D43: names are 1-20 characters after trimming; the web app owns the avatar set.
export const NAME_MAX = 20
export const AVATAR_PATTERN = /^[a-z0-9-]{1,32}$/

// D41: anything bigger is not a message this server sends or expects.
export const MAX_BODY_BYTES = 1024
export const MAX_FRAME_BYTES = 4096

// D34: the one Directory object.
export const DIRECTORY_NAME = "directory"

// D91, D95: "Your games" lists at most 20 rooms, and a lobby nobody started for 7 days.
export const GAMES_LIST_LIMIT = 20
export const LOBBY_LISTED_DAYS = 7
export const DAY_MS = 24 * 60 * 60 * 1000

// D174: the rooms an edit tells at once, newest first. A free Worker may make 50 subrequests
// per request; older rooms take the change at the player's next hello.
export const EDIT_ROOMS_LIMIT = 40

// WebSocket close codes in the application range (4000-4999).
export const CLOSE_UNAUTHENTICATED = 4401
export const CLOSE_ROOM_NOT_FOUND = 4404

// A15: the browser's heartbeat while its page is visible. The runtime answers it without
// waking the Room, and a visible socket with no sign of life for LIVE_WITHIN_MS is away.
export const HEARTBEAT_REQUEST = '{"type":"ping"}'
export const HEARTBEAT_RESPONSE = '{"type":"pong"}'
export const LIVE_WITHIN_MS = 90_000

// D239: how long saving your name waits for your rooms.
export const ROOM_TELL_TIMEOUT_MS = 2000
