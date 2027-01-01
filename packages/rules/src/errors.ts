import type { GameState } from "./state"

export type RuleErrorCode =
  | "invalid_move"
  | "game_over"
  | "unknown_player"
  | "not_your_turn"
  | "card_not_in_hand"
  | "card_not_playable"
  | "silenced"
  | "only_drawn_card"
  | "colour_required"
  | "colour_not_allowed"
  | "must_answer_stack"
  | "no_stack"
  | "already_drew"
  | "nothing_to_pass"
  | "no_onnu_window"
  | "not_onnu_player"
  | "onnu_already_called"
  | "cannot_catch_self"
  | "call_needs_one_card"
  | "unmaiya_not_now"
  | "must_take"
  | "nothing_to_take"
  | "no_notice"
  | "throw_required"
  | "throw_not_allowed"
  | "bad_throw"
  | "swap_target_required"
  | "swap_target_invalid"

export type MoveResult = { ok: true; state: GameState } | { ok: false; error: RuleErrorCode }

export type SetupErrorCode = "invalid_player_count" | "duplicate_player" | "first_player_not_seated"

export type CreateGameResult = { ok: true; state: GameState } | { ok: false; error: SetupErrorCode }
