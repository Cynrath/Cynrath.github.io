---
id: "TASK-0007"
title: "Sync site version claims with latest ACKit and Spec Kit Bridge releases"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Check every version and repo-stat claim on the site against the latest published ACKit and ACKit Spec Kit Bridge releases, and sync the stale ones.

## Scope

- Compare site claims against npm latest, GitHub latest releases, GitHub repo stats and local sibling checkouts for ACKit and the bridge.
- Update stale bridge version surfaces (0.1.2 -> 0.1.3) and stale star counts (14 -> 16).
- Leave historical task records untouched.

## Out of scope

- Republishing Docs7 documentation (owned by the product repositories).
- Changing hero/demo content beyond the version/star claims themselves.

## Affected files

- index.html, llms.txt, llms-full.txt

## Required tests

- `node scripts/verify-site.mjs` PASS (JSON-LD/pin/llms version agreement guards).
- Live curl after deploy: homepage shows bridge 0.1.3 and 16 stars; no 0.1.2 remains on published surfaces.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Source comparison: npm latest, `gh release list`, sibling checkout package.json versions, GitHub API repo stats.
2. `node scripts/verify-site.mjs` — PASS.
3. Live curl after deploy: bridge 0.1.3 claims present, 0.1.2 absent from published surfaces.

## Risks

- Star counts drift again over time; version pins are guarded by verify-site consistency checks but freshness against upstream releases is manual.

## Rollback plan

Focused commit revert.

## Completion notes

Findings: ACKit latest is 0.6.1 everywhere (npm, GitHub release v0.6.1 2026-12-10, sibling checkout) — site ACKit claims already current, unchanged. Bridge latest is 0.1.3 (released 2026-12-23; npm, GitHub, sibling checkout agree) while the site claimed 0.1.2 — updated JSON-LD softwareVersion, work-card label, install pin, llms.txt bridge line and llms-full.txt current version. ACKit repo stats via GitHub API: stars 16 (site said 14 — updated in work card, hero console and footer stats), forks 1 and open issues 0 already correct.
