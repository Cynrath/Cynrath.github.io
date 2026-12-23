---
id: "TASK-0016"
title: "Restore deleted index sections: features, work, docs, principles, footer profile"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Undo the over-deletion from TASK-0014/TASK-0015: restore the feature article grid, work section, docs hub, principles section and footer GitHub profile card exactly as they were before PR #37, while keeping the navbar scroll-animation revert.

## Scope

- Restore index.html, assets/css/site-1..site-5.css and assets/js/cynrath-main.js from commit 9735bdc (pre-PR#37 main), then re-apply only the navbar revert: delete the .topbar.scrolled CSS block and truncate the JS scroll toggle.
- Restore the verify ?page= card guard (cards return); scrolled guard stays absent.
- Annotate TASK-0014/TASK-0015 archive records with corrections.

## Out of scope

- Any other change from PR#37 era (badges, typography tokens, Ask, embed all stay as they were at 9735bdc).

## Affected files

- index.html, assets/css/site-1.css, assets/css/site-2.css, assets/css/site-3.css, assets/css/site-4.css, assets/css/site-5.css, assets/js/cynrath-main.js, scripts/verify-site.mjs, docs/tasks/archive/TASK-0014-*.md, docs/tasks/archive/TASK-0015-*.md

## Required tests

- `node scripts/verify-site.mjs` PASS; `node --check assets/js/cynrath-main.js` exit 0.
- `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live desktop screenshot after deploy: all sections present (features, work, docs, principles, footer), navbar static 78px on scroll.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Restored files from 9735bdc (`git checkout 9735bdc -- index.html assets/css/site-*.css assets/js/cynrath-main.js`); CSS brace balance and JS syntax re-verified.
2. Re-applied navbar revert only: deleted .topbar.scrolled CSS block, truncated JS scroll toggle (tilt selector intact with .feature restored).
3. `node scripts/verify-site.mjs` — PASS; `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
4. Live desktop screenshot after deploy recorded in the PR thread.

## Risks

- Restored index brings back the ?page= card guard requirement (re-added).

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: user clarified the sections should have stayed (features, documentation, selected repositories, engineering principles, GitHub profile). Restored all of them byte-for-byte from 9735bdc; kept only the navbar revert from the TASK-0014/0015 era. TASK-0014 and TASK-0015 records annotated as superseded by this restore.

Correction (TASK-0017): at the user's direction the ACKit feature grid and docs-hub card layout were removed again (sections themselves kept: ACKit head+install, docs head+actions).
