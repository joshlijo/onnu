#!/usr/bin/env bash
# Runs after Claude edits or writes a file.
# Formats the file with Prettier, then lints TypeScript and .mjs files with ESLint.
# Exit 2 sends the lint errors back to Claude so it fixes them straight away.

set -uo pipefail

file=$(jq -r '.tool_input.file_path // empty')
[ -z "$file" ] && exit 0
[ -f "$file" ] || exit 0

root="$CLAUDE_PROJECT_DIR"
case "$file" in
  "$root"/*) ;;
  *) exit 0 ;;
esac

# Skip installed packages and wrangler's local state.
case "$file" in
  */node_modules/*|*/.wrangler/*) exit 0 ;;
esac

case "$file" in
  *.ts|*.mjs|*.json) ;;
  *) exit 0 ;;
esac

cd "$root" || exit 0

format_output=$(pnpm exec prettier --write --log-level warn "$file" 2>&1)
if [ $? -ne 0 ]; then
  echo "Prettier could not format $file (often a syntax error). Fix it before moving on:" >&2
  echo "$format_output" >&2
  exit 2
fi

case "$file" in
  *.ts|*.mjs) ;;
  *) exit 0 ;;
esac

lint_output=$(pnpm exec eslint --max-warnings 0 --no-warn-ignored "$file" 2>&1)
if [ $? -ne 0 ]; then
  echo "ESLint found problems in $file. Fix them before moving on:" >&2
  echo "$lint_output" >&2
  exit 2
fi

exit 0
