---
id: "TASK-0002"
title: "Fix ACKit sync CRLF conflicts with .gitattributes eol=lf"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Stop Windows CRLF checkouts from surfacing as ACKit owned-asset conflicts (conflict-user-modified) after merges by pinning LF line endings in .gitattributes.

## Scope

- Add `.gitattributes` with `* text=auto eol=lf` so checkouts stay LF on every platform.
- Run `ackit sync --force` once to discard the CRLF artifacts and re-baseline ownership hashes.

## Out of scope

- Changing ACKit config, thresholds or policies.
- Editing builtin skill content.

## Affected files

- .gitattributes, .agents/skills/** (LF renormalized), AGENTS.md (managed block refresh)

## Required tests

- `ackit sync --check` exit 0 (all managed assets up-to-date).
- `ackit doctor` all checks passed.
- `node scripts/verify-site.mjs` PASS.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. `ackit sync --check` — exit 0, all managed assets up-to-date.
2. `ackit doctor` — all checks passed.
3. `node scripts/verify-site.mjs` — PASS.

## Risks

- Renormalized skill files show as modified until committed; content is unchanged (line endings only, `git diff` empty apart from .gitattributes).

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: root cause was core.autocrlf=true converting ACKit-owned skill files to CRLF on checkout, which ACKit byte-compares as conflict-user-modified. Added .gitattributes (* text=auto eol=lf), ran ackit sync --force (discarded CRLF artifacts, refreshed AGENTS.md managed block), then ackit sync --check exit 0 and ackit doctor all passed.
