# CLAUDE.md

@AGENTS.md

## Project rules on top of AGENTS.md

- Topic rules live in `.claude/rules/`. Most load only when you touch matching files; `quality.md` and `security.md` always load.
- The spec is `docs/2026-11-27-onnu-design.md`. Read it before coding a feature, and keep to its numbered decisions (D1–D33, amendments A1 onwards). If code needs to differ from a decision, stop and say so; never change course silently.
- Work on a feature branch, never on `main`. One commit per planned part. Commit only when Joshua asks.
- Never add `Co-Authored-By` or "Generated with Claude" lines to commits or PRs.
- A task is done only when `pnpm check` passes (format check, typecheck, lint, tests). Paste the command output as evidence; never say "should work".
- Joshua starts dev servers and runs `wrangler login` himself. Run only commands that finish (`pnpm check`, `vitest run`, `wrangler types`).
- Explain each new file to Joshua line by line when asked to; he must be able to defend every line in review.

## Surprise

- Onnu is a surprise for the person it is made for. Never suggest contacting her or asking her anything, including rules questions.
- Personal words (seat titles, the welcome note, in-game words) live only in `apps/web/src/content/` in this private repo. Nowhere else: not in code, tests, fixtures, commit messages or public URLs.
- Never read or copy the WhatsApp export in `~/Downloads`.

## Compact instructions

When compacting, keep: the current spec and plan file paths, which plan step is in progress, failing test names and error text, and any decision the user made in this session.
