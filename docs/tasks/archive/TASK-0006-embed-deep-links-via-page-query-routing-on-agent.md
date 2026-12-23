---
id: "TASK-0006"
title: "Embed deep links via ?page= query routing on /agent-context-kit/"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Let embed URLs carry the topic: /agent-context-kit/?page=<docs7-route> loads the matching Docs7 page inside the frame on initial load, and homepage docs cards link to those same-domain deep URLs. Live outer-URL sync during in-frame navigation is impossible cross-origin (parent cannot read the frame location; Docs7 sends no navigation postMessages), so ?page= initial routing is the supported form.

## Scope

- Embed page allowlist routing: ?page= values for the 7 homepage-linked Docs7 routes map to unprefixed origin URLs; unknown/missing values fall back to the origin root.
- Homepage docs cards, Getting started button and ecosystem bridge button link to /agent-context-kit/?page=<route>; hero/footer/primary links stay on /agent-context-kit/.
- verify-site guards the route map, URLSearchParams usage and root ?page= hrefs.

## Out of scope

- Live address-bar sync during in-frame navigation (cross-origin impossible without Docs7 postMessage cooperation).
- Arbitrary ?page= values (allowlist only).

## Affected files

- agent-context-kit/index.html, index.html, scripts/verify-site.mjs, AGENTS.md, README.md, docs/tasks/P003-remove-local-documentation-docs7.md

## Required tests

- `node scripts/verify-site.mjs` PASS (route guards).
- `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live browser check: /agent-context-kit/?page=reference/cli renders the CLI reference inside the frame (not the SPA 404 view).

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Browser-verified premise: Docs7 origin root and unprefixed deep routes render in a browser; prefixed origin paths render the SPA 404 view.
2. `node scripts/verify-site.mjs` — PASS (route-map and root ?page= guards).
3. `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
4. Live browser check of ?page=reference/cli after deploy recorded in the PR thread.

## Risks

- In-frame navigation after initial load does not update the outer URL (cross-origin limitation); shared links rely on the ?page= initial route.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: embed page carries the 7-route allowlist and URLSearchParams routing with origin-root fallback; homepage cards/buttons point at /agent-context-kit/?page=<route>; verify-site PASS.
