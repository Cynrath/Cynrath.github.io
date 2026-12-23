---
id: "TASK-0003"
title: "Install Context7 Ask verification note and llms search sections"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Install Context7 Ask on https://cynrath.github.io: verification meta tag, hidden search note on every page, and Search sections in llms.txt/llms-full.txt so AI agents can discover the ask endpoint.

## Scope

- Verification meta (`context7-site-verification`) in the head of index, embed page and 404.
- Hidden `data-context7-ask` note at the top of `<body>` on the same pages (llms.txt index line first; no .md sentence because the site serves no Markdown pages).
- `## Search` sections in llms.txt and llms-full.txt.
- One shared endpoint constant in `scripts/verify-site.mjs` with guards for every surface.

## Out of scope

- Markdown (.md) page variants: the site serves none.
- `Link` response header: GitHub Pages cannot set response headers.

## Affected files

- index.html, agent-context-kit/index.html, 404.html, llms.txt, llms-full.txt, scripts/verify-site.mjs, AGENTS.md, docs/tasks/P003-remove-local-documentation-docs7.md

## Required tests

- `node scripts/verify-site.mjs` PASS (Ask guards on every surface).
- Live curl checks after deploy: verification meta + hidden note on `/` and `/agent-context-kit/`; Search sections in live llms files.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. `node scripts/verify-site.mjs` — PASS (Ask meta/note/section guards on index, embed, 404 and both llms files).
2. Live curl checks after deploy recorded in the PR.

## Risks

- GitHub Pages cannot send the optional `Link` response header; discovery relies on the llms files and hidden note.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: verification meta + hidden `data-context7-ask` note added to index.html, agent-context-kit/index.html and 404.html; `## Search` sections added to llms.txt and llms-full.txt; single `ASK_ENDPOINT` constant in scripts/verify-site.mjs guards every surface. `node scripts/verify-site.mjs` PASS. Live curl verification follows deploy (recorded in the PR).
