---
id: "TASK-0014"
title: "Remove feature article cards from index and revert navbar scroll change"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Simplify the root index as the user actually intended: delete the 20 feature <article> cards from the ACKit section (content duplicated by Docs7), remove their now-dead CSS/JS references, and revert the navbar scroll animation added in TASK-0012.

## Scope

- Delete the .feature-grid block (20 <article class="feature"> cards) from index.html; keep the ACKit section head, lead and install box.
- Remove dead .feature CSS rules from site-2.css and site-5.css (brace-balanced filter) and the inline .feature:nth-child accent rules in index.html.
- Revert navbar scroll change: delete the .topbar/.topbar.scrolled tail rules from site-5.css, truncate the appended scroll toggle from cynrath-main.js, remove .feature from the tilt selector, drop the verify scrolled guard.
- Annotate TASK-0012 archive record with the correction.

## Out of scope

- Deleting other sections (work, docs hub, principles, footer) — user clarified sections stay.
- Badges, typography tokens, Ask/widget/embed (unchanged).

## Affected files

- index.html, assets/css/site-2.css, assets/css/site-5.css, assets/js/cynrath-main.js, scripts/verify-site.mjs, docs/tasks/archive/TASK-0012-simplify-homepage-cards-add-navbar-scroll-animat.md

## Required tests

- `node scripts/verify-site.mjs` PASS; `node --check assets/js/cynrath-main.js` exit 0.
- `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live check: ACKit section shows head+install only; navbar height stays 78px after scroll (no scrolled class).

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Counts before/after: 20 feature articles in index.html -> 0; .feature CSS mentions -> 0 in site-2/site-5; JS syntax check exit 0.
2. `node scripts/verify-site.mjs` — PASS (scrolled guard removed with the feature).
3. `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
4. Live check after deploy: ACKit section compact (head + install), navbar unchanged on scroll.

## Risks

- Feature summaries are gone from the landing page by design; Docs7 remains the canonical deep source (linked from hero/docs).

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: TASK-0012 had misread "remove the cards" as de-cardifying styles; user corrected scope — delete the unnecessary info (article) cards and revert the navbar change. Removed the feature grid, its CSS (17 rules site-2, 6 site-5) and inline accent rules, truncated the navbar scroll toggle from cynrath-main.js, deleted the .topbar.scrolled CSS block, dropped the verify guard, annotated TASK-0012.

Correction (TASK-0015): scope was widened by the user to the whole index — work, docs-hub and principles sections and the footer profile card were also removed, with their CSS/JS cleaned up. TASK-0014's feature-only completion above is superseded by that broader simplification.

Correction (TASK-0016): the broader simplification itself was reverted at the user's request — feature, work, docs, principles and footer sections are restored. Only the navbar revert from TASK-0014 stands.
