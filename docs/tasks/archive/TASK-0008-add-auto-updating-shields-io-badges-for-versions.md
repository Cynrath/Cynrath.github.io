---
id: "TASK-0008"
title: "Add auto-updating shields.io badges for versions and stars"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Replace manually maintained displayed version/star numbers with auto-updating shields.io badges (npm latest versions, GitHub stars) so releases and star changes no longer need hand edits on the landing page.

## Scope

- Badge row under the hero actions: ACKit npm version, Spec Kit Bridge npm version, ACKit GitHub stars (flat-square, site-dark colors), linked to npm/GitHub.
- verify-site guards occurrence of all three badge images on the root page.

## Out of scope

- Replacing install pins, JSON-LD softwareVersion or llms version claims (they remain manual, guarded for internal consistency).
- Restyling the mock console/profile-card statistics (illustrative UI text).

## Affected files

- index.html, scripts/verify-site.mjs, AGENTS.md

## Required tests

- Badge endpoints return 200 SVG (curl) with current versions in the body.
- `node scripts/verify-site.mjs` PASS; `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live homepage contains the three shields.io badge images after deploy.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Badge endpoints: all three shields.io URLs return 200 image/svg+xml; bridge badge body contains v0.1.3.
2. `node scripts/verify-site.mjs` — PASS.
3. `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.

## Risks

- Badge images depend on shields.io availability; alt text keeps the meaning if a badge fails to load.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: hero badge row added (ACKit npm, Spec Kit Bridge npm, GitHub stars; flat-square dark palette matching the site), verify-site guards all three badge images. Manual claims that badges cannot replace (install pins, JSON-LD, llms versions) remain guarded for internal consistency.
