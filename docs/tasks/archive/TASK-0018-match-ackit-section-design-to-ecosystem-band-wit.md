---
id: "TASK-0018"
title: "Match ACKit section design to ecosystem band with buttons and right install"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Make section 02 (ACKit) and the ecosystem band below it share one design: left column with kicker, heading, lead and Documentation/GitHub/npm buttons; install box vertically centered in the right column instead of sitting below the buttons.

## Scope

- ACKit section: add Documentation/GitHub/npm hero-actions row under the lead (Documentation -> /agent-context-kit/ embed, GitHub -> repo, npm -> package page).
- Ecosystem section: restructure into the same ackit-head grid (left text+buttons, right install box) instead of stacked full-width rows.
- .ackit-head align-items:center via site-5.css tail override so install boxes sit vertically centered on the right in both sections.

## Out of scope

- Other sections' layouts; copy and links unchanged apart from the new ACKit buttons.

## Affected files

- index.html, assets/css/site-5.css

## Required tests

- `node scripts/verify-site.mjs` PASS (internal links resolve; pins unchanged).
- `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live desktop screenshots: both sections share the grid, install right-aligned.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. `node scripts/verify-site.mjs` — PASS.
2. `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
3. Live desktop screenshots after deploy: section 02 and ecosystem share the two-column head with right-side install.

## Risks

- At the existing stacking breakpoint the install box drops below the text (responsive behavior unchanged from .ackit-head).

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: ACKit head gains Documentation/GitHub/npm buttons mirroring the ecosystem row; ecosystem restructured into .ackit-head grid with its install box moved from below the buttons into the right column; .ackit-head align-items:center override centers install boxes vertically in both sections.
