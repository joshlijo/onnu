#!/usr/bin/env bash
# Runs before Claude runs a Bash command.
# Refuses any command that names an env file, a wrangler .dev.vars file or
# wrangler's OAuth token folder (.wrangler/config), so secrets can't be printed
# through the shell (the Read and Edit deny rules don't cover Bash).
# .env.template holds placeholders only, so it stays allowed.

set -uo pipefail

if ! command -v jq >/dev/null 2>&1; then
  echo "block-env-in-bash: jq is not installed, so Bash commands can't be checked. Install jq (brew install jq)." >&2
  exit 2
fi

command_text=$(jq -r '.tool_input.command // empty')
[ -z "$command_text" ] && exit 0

# Drop the allowed file name, then look for ".env" or ".dev.vars" that isn't
# part of a longer word (so "process.env.X" in a script still passes).
checked_text=${command_text//.env.template/}
if printf '%s' "$checked_text" | grep -Eq '(^|[^A-Za-z0-9_])\.(env|dev\.vars)([^A-Za-z0-9_]|$)'; then
  echo "Blocked: this command names an env or .dev.vars file, which may hold secrets (.claude/rules/security.md). Use key names only, or ask Joshua to run it." >&2
  exit 2
fi

# Wrangler keeps its OAuth token under .wrangler/config (in ~ or the OS config
# folder). The project's own .wrangler/state and .wrangler/tmp stay allowed.
if printf '%s' "$command_text" | grep -Eq '\.wrangler/config'; then
  echo "Blocked: this command names wrangler's credential folder (.wrangler/config), which holds Joshua's Cloudflare token (.claude/rules/security.md)." >&2
  exit 2
fi

exit 0
