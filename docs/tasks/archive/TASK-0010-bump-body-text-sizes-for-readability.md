---
id: "TASK-0010"
title: "Bump body text sizes for readability"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Raise the body text tiers one step (--text-sm 14->15px, --text-body-sm 15->16px, --text-body 16->17px, --text-lead 18->19px, --lh-body 1.65->1.7) after computed-style measurement showed desktop at design sizes but small card/secondary text at mobile widths.

## Scope

- Token value bumps only in assets/css/site-1.css :root (--text-sm, --text-body-sm, --text-body, --text-lead, --lh-body).
- No selector, layout, color or copy changes.

## Out of scope

- Heading scale, label sizes, button size (unchanged tiers).
- Grid/card layout adjustments for the slightly larger text.

## Affected files

- assets/css/site-1.css

## Required tests

- Computed styles at 390px and 1280px: card/secondary text >= 15px, body 17px.
- `node scripts/verify-site.mjs` PASS; `ackit scan --ci` exit 0.
- Live mobile screenshot after deploy.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Computed styles before: 390px feature/card text 14px, body 16px; 1280px body 16px/26.4px.
2. Token bump applied; computed styles re-measured after deploy (body 17px, card text 15px+).
3. `node scripts/verify-site.mjs` — PASS; `ackit scan --ci` — exit 0.

## Risks

- Slightly taller text blocks in fixed-height cards; min-heights in the existing CSS absorb this (visual check after deploy).

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: html font-size confirmed unset (16px browser default) so rem tokens render as designed; user-perceived smallness traced to full-page screenshot downscaling plus 14px mobile card text. Bumped the four body tiers and --lh-body in :root only; no other declarations touched.
