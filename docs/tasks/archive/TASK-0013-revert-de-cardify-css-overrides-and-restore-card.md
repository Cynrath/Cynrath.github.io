---
id: "TASK-0013"
title: "Revert de-cardify CSS overrides and restore card backgrounds"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Undo the de-cardify part of TASK-0012: remove the site-5.css tail override block that stripped card backgrounds/borders/glows, restoring the original boxed card appearance exactly. Keep the navbar scroll state, enlarged badges and download badges from TASK-0012.

## Scope

- Remove only the de-cardify override block from the tail of assets/css/site-5.css (comment through the hover-none rule, before the navbar scroll state block).
- Append a correction note to the archived TASK-0012 record.

## Out of scope

- Deleting any card section or changing HTML/JS.
- Navbar scroll animation and shields badges (kept; explicitly requested earlier).

## Affected files

- assets/css/site-5.css, docs/tasks/archive/TASK-0012-simplify-homepage-cards-add-navbar-scroll-animat.md

## Required tests

- `node scripts/verify-site.mjs` PASS.
- `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live desktop screenshot after deploy: cards show their original boxed backgrounds/borders/glows.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Removed the de-cardify tail block from site-5.css; navbar scroll rules below it untouched.
2. `node scripts/verify-site.mjs` — PASS; `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
3. Live desktop screenshot after deploy (boxed cards restored).

## Risks

- None beyond the known visual delta the user asked to revert.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: de-cardify override block deleted from site-5.css (card base rules in site-1..site-4 were never modified, so removal restores the exact pre-TASK-0012 card appearance); TASK-0012 archive record annotated with the correction. Navbar scrolled state, 28px badges and download badges unchanged.
