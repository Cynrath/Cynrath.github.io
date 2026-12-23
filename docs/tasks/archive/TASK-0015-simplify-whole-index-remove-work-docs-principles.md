---
id: "TASK-0015"
title: "Simplify whole index: remove work, docs, principles and footer card sections"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Simplify the whole root index, not just the articles: remove the work, docs-hub and principles sections plus the footer profile card (the unnecessary, bad-looking card bulk), keep hero, ACKit intro, ecosystem and a minimal footer.

## Scope

- Delete from index.html: work section, docs-hub section, principles section, footer github-layout/profile card (TASK-0014 already removed the feature grid and navbar animation).
- Nav reduces to ACKit + GitHub.
- CSS cleanup across all site-*.css for removed sections (brace-balanced filter); site-3.css and site-4.css emptied and deleted with their link tags; live ACKit-head styles in site-2.css kept.
- JS cleanup: principles stepper removed from cynrath-main.js; tilt selector reduced to .terminal.
- verify-site: drop the root ?page= card guard (cards gone; embed ?page= routing stays for direct URLs).

## Out of scope

- Hero console, ACKit intro/install, ecosystem band (kept).
- Deleting the embed page or ?page= routing itself.

## Affected files

- index.html, assets/css/site-1.css, assets/css/site-2.css, assets/css/site-3.css (deleted), assets/css/site-4.css (deleted), assets/css/site-5.css, assets/js/cynrath-main.js, scripts/verify-site.mjs

## Required tests

- `node scripts/verify-site.mjs` PASS; `node --check assets/js/cynrath-main.js` exit 0.
- CSS brace balance after filtering; `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live desktop check after deploy: lean index (hero, ACKit intro, ecosystem, footer), navbar static on scroll.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Section inventory before/after: hero, ackit, ecosystem, footer remain; work/docs/principles/github-layout gone.
2. Brace balance verified after CSS filtering (all files balanced; site-3 emptied to 1 byte and deleted, site-4 reduced to dead .step-no rules and deleted).
3. `node scripts/verify-site.mjs` — PASS; JS syntax check exit 0; `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
4. Live desktop screenshot after deploy recorded in the PR thread.

## Risks

- Removed sections' anchors (#work/#docs/#principles) now 404 to the custom page if linked externally; nav updated accordingly.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: user clarified simplification applies to the whole index, not just articles. Deleted work/docs-hub/principles sections and footer profile card from index.html, reduced nav to ACKit+GitHub, filtered dead CSS across all stylesheets (site-3/site-4 deleted with link tags), removed principles stepper JS, annotated TASK-0014 as superseded by this task. Hero, badges, ACKit intro/install, ecosystem and minimal footer remain.

Correction (TASK-0016): this whole-index simplification was reverted at the user's request - work, docs-hub, principles and footer profile sections are restored from the pre-TASK-0014 tree. Only the navbar revert stands.
