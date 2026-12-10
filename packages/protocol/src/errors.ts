import type { RuleErrorCode, SetupErrorCode } from "@onnu/rules"

// Codes the server adds to the engine's RuleErrorCode and SetupErrorCode (D41).
export type ServerErrorCode =
  | "bad_message"
  | "not_found"
  | "unknown_token"
  | "invalid_name"
  | "invalid_avatar"
  | "room_not_found"
  | "not_seated"
  | "not_host"
  | "wrong_phase"
  | "not_enough_players"
  | "game_already_open"
  | "try_again"
  | "invalid_code"
  | "welcome_refused"
  | "welcome_used"

// Every code a client can receive, in an error frame or an HTTP body (D49).
export type ErrorCode = RuleErrorCode | SetupErrorCode | ServerErrorCode
