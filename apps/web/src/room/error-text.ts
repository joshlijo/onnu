import type { ErrorCode } from "@onnu/protocol"

// D49: one plain line per code. The Record type makes a missing code a typecheck failure.
// Generic UI text, not personal words (D51).
export const ERROR_TEXT: Record<ErrorCode, string> = {
  invalid_move: "That move isn't allowed",
  game_over: "The game is over",
  unknown_player: "You're not in this game",
  not_your_turn: "It's not your turn yet",
  card_not_in_hand: "That card isn't in your hand",
  card_not_playable: "That card can't go on the pile",
  silenced: "Only a number card can go now",
  only_drawn_card: "You can only play the card you just drew",
  colour_required: "Pick a colour first",
  colour_not_allowed: "That card doesn't take a colour",
  must_answer_stack: "Answer the stack or take it",
  no_stack: "There's no stack to take",
  already_drew: "You've already drawn this turn",
  nothing_to_pass: "Draw a card before you pass",
  no_onnu_window: "It's too late for that",
  not_onnu_player: "Only the player on one card can call that",
  onnu_already_called: "That was already called",
  cannot_catch_self: "You can't catch yourself",
  call_needs_one_card: "That play does not leave you on one card",
  unmaiya_not_now: "That card only answers a Neraiya",
  must_take: "Take your cards first",
  nothing_to_take: "There's nothing to take",
  no_notice: "There's nothing to read",
  throw_required: "Pick a card to throw. Reload if you can't",
  throw_not_allowed: "You can't throw a card with that",
  bad_throw: "You can't throw that card",
  swap_target_required: "Pick who to swap with",
  swap_target_invalid: "You can't swap with them",
  invalid_player_count: "A game needs two to six players",
  duplicate_player: "Someone is seated twice",
  first_player_not_seated: "The first player isn't seated",
  bad_message: "Something went wrong. Reload the page",
  not_found: "That page doesn't exist",
  unknown_token: "This device isn't known any more. Pick a name again",
  invalid_name: "A name needs 1 to 20 characters",
  invalid_avatar: "Pick one of the avatars",
  invalid_code: "That code didn't work. Make a new one on your other device",
  welcome_refused: "That didn't work. Check the key and the code",
  welcome_used: "That link has already been used",
  room_not_found: "Room not found",
  not_seated: "You're watching this game",
  not_host: "Only the host can do that",
  wrong_phase: "You can't do that right now",
  not_enough_players: "You need at least two players",
  game_already_open: "These players already have a game open",
  try_again: "The server is busy. Try again",
}

// Shown when a request never reached the server.
export const NETWORK_TEXT = "Can't reach the server. Check your connection"

export function errorText(code: ErrorCode): string {
  return ERROR_TEXT[code]
}

export function apiErrorText(code: ErrorCode | "network"): string {
  return code === "network" ? NETWORK_TEXT : errorText(code)
}

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === "string" && Object.hasOwn(ERROR_TEXT, value)
}
