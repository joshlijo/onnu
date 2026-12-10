import { hasExactKeys, isNonNegativeInteger, isRecord } from "./json-shape"
import { parseCards, type CardChecker } from "./parse-card"
import { INVALID, seated, type Parsed } from "./parse-seat"
import type { ForcedReason, Notice, NoticeReason, PlayerId, WaitingTake } from "./state"

const TAKE_KEYS: readonly string[] = ["playerId", "reason", "count", "held", "keepsTurn"]
const NOTICE_KEYS: readonly string[] = ["playerId", "reason", "count"]

export function isForcedReason(value: unknown): value is ForcedReason {
  return value === "addi-venuma" || value === "konjo" || value === "neraiya" || value === "kovam"
}

// D209: the held cards go through the same checker as the hands, so none is held twice.
export function parseTake(
  input: unknown,
  seats: readonly PlayerId[],
  checker: CardChecker
): Parsed<WaitingTake | null> {
  if (input === null) return null
  if (!isRecord(input) || !hasExactKeys(input, TAKE_KEYS)) return INVALID
  const playerId = seated(input.playerId, seats)
  const held = parseCards(input.held, checker)
  const { reason, count, keepsTurn } = input
  if (
    playerId === INVALID ||
    held === null ||
    !isForcedReason(reason) ||
    !isNonNegativeInteger(count) ||
    typeof keepsTurn !== "boolean"
  ) {
    return INVALID
  }
  return { playerId, reason, count, held, keepsTurn }
}

function isNoticeReason(value: unknown): value is NoticeReason {
  return value === "caught" || value === "bluff-caught" || value === "honest-call"
}

function parseNotice(input: unknown, seats: readonly PlayerId[]): Notice | null {
  if (!isRecord(input) || !hasExactKeys(input, NOTICE_KEYS)) return null
  const playerId = seated(input.playerId, seats)
  const { reason, count } = input
  if (playerId === INVALID || !isNoticeReason(reason) || !isNonNegativeInteger(count)) return null
  return { playerId, reason, count }
}

export function parseNotices(input: unknown, seats: readonly PlayerId[]): Parsed<Notice[]> {
  if (!Array.isArray(input)) return INVALID
  const notices: Notice[] = []
  for (const item of input) {
    const notice = parseNotice(item, seats)
    if (notice === null) return INVALID
    notices.push(notice)
  }
  return notices
}
