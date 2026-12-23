---
id: "TASK-0004"
title: "Embed Docs7 paths under agent-context-kit and point root links same-domain"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Keep documentation navigation on cynrath.github.io: mirror the Docs7 paths linked from the homepage as full-viewport iframe embed pages under /agent-context-kit/, and point every homepage Docs7 link at the same-domain embed instead of the docs7.io origin.

## Scope

- Embed pages under agent-context-kit/ for the root and every Docs7 path linked from the homepage (guides/getting-started, guides/agent-integration, guides/spec-kit-bridge, reference/cli, reference/drift, concepts/workflows, concepts/evidence-verification); each canonicalizes to its Docs7 origin URL and carries widget + Ask meta/note.
- Point all homepage documentation links (hero, docs hub, cards, ecosystem, footer, JSON-LD) at the same-domain embed paths; no href to docs7.io remains on the root page.
- humans.txt and 404.html documentation links become same-domain embed URLs.
- verify-site.mjs EXPECTED_EMBEDS guard replaces the single-page guard.

## Out of scope

- True reverse proxying (impossible on GitHub Pages; no owned domain).
- Embed pages for Docs7 paths not linked from the homepage (they still 404).
- llms.txt/llms-full.txt canonical Docs7 origin URLs (agent discovery stays pointed at the origin).

## Affected files

- agent-context-kit/** (8 embed pages), index.html, humans.txt, 404.html, scripts/verify-site.mjs, AGENTS.md, README.md, docs/tasks/P003-remove-local-documentation-docs7.md

## Required tests

- `node scripts/verify-site.mjs` PASS (embed set + no external Docs7 hrefs on root).
- `ackit sync --check` exit 0; `ackit doctor` passed; `ackit scan --ci` exit 0.
- Live curl after deploy: deep embed path returns 200 with iframe to the matching origin path.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. `node scripts/verify-site.mjs` — PASS (EXPECTED_EMBEDS guard, no external Docs7 hrefs on root).
2. `ackit sync --check`, `ackit doctor`, `ackit scan --ci` — exit 0.
3. Live fetch of /agent-context-kit/ before the change: HTTP 200 with iframe (user-side 404 was browser cache).

## Risks

- Iframe deep paths cannot be shared as origin URLs; each embed canonicalizes to its Docs7 origin for search engines.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: 8 embed pages generated (root + 7 deep paths), each with canonical origin link, Context7 widget and Ask meta/note; root index hrefs transformed to same-domain embed paths (0 docs7.io hrefs remain), JSON-LD points at embed URLs, humans.txt and 404.html updated. verify-site PASS.

Correction (TASK-0005): the 7 deep embed pages were removed as unnecessary — Docs7 sidebar navigation works inside the single root iframe, and the address bar stays on /agent-context-kit/ during in-frame navigation. The root embed now loads the Docs7 origin root because prefixed origin paths render the Docs7 SPA 404 view in browsers.
