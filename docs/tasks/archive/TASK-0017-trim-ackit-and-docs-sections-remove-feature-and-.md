---
id: "TASK-0017"
title: "Trim ACKit and Docs sections: remove feature and docs card grids"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Trim the two sections the user pointed at: in "Repository context you can inspect." remove the 20 feature article cards (keep heading, lead, install box); in "Everything behind the commands." remove the docs card layout (keep heading, lead, action buttons). Clean the dead CSS/JS that follows.

## Scope

- index.html: delete .feature-grid (20 articles) from the ACKit section and .docs-layout (primary + 7 link cards) from the docs section; keep both section heads, leads, install box and action buttons.
- CSS: drop .feature and docs-layout/primary/link/command/label rules across site-*.css (brace-balanced filter); remove inline .feature accent rules.
- JS: drop .feature from the tilt selector.
- verify-site: drop the root ?page= card guard (embed ?page= routing itself stays).

## Out of scope

- Work, principles, ecosystem, hero, footer sections (untouched this round).
- Navbar, badges, typography tokens, Ask/widget/embed (unchanged).

## Affected files

- index.html, assets/css/site-2.css, assets/css/site-3.css, assets/css/site-5.css, assets/js/cynrath-main.js, scripts/verify-site.mjs

## Required tests

- `node scripts/verify-site.mjs` PASS; `node --check assets/js/cynrath-main.js` exit 0.
- CSS brace balance after filtering; `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live screenshots after deploy: ACKit section compact, docs section head-only.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Removal counts: 20 feature articles and the docs-layout block removed from index.html; CSS rules dropped per file with brace balance verified (site-2 34/34, site-5 108/108); JS syntax check exit 0.
2. `node scripts/verify-site.mjs` — PASS (root ?page= card guard removed with the cards).
3. `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
4. Live screenshots after deploy recorded in the PR thread.

## Risks

- Removed anchors inside the two sections (none were nav targets; docs actions remain).

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: user pointed at the two section headings and asked to remove the unnecessary parts and simplify. ACKit section now ends at the install box; docs section is head + action buttons only. Dead .feature/.docs-* CSS and inline accent rules cleaned; embed ?page= routing preserved for direct URLs.
