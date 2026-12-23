---
id: "TASK-0005"
title: "Remove deep Docs7 embed pages, root embed loads Docs7 origin root"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Simplify the Docs7 embed surface to the single /agent-context-kit/ page: delete the deep embed pages (Docs7 sidebar navigation works inside the frame), point its iframe at the Docs7 origin root (prefixed origin paths render the Docs7 SPA 404 view in browsers, verified live), and point every homepage documentation link at the same-domain embed.

## Scope

- Delete the 7 deep embed pages under agent-context-kit/ (guides/, reference/, concepts/).
- Root embed iframe src + canonical become the Docs7 origin root (https://cynrath-agent-context-kit.docs7.io/).
- All homepage documentation hrefs point at /agent-context-kit/; JSON-LD bridge url points at the Docs7 bridge guide; humans.txt documentation URLs point at the embed root.
- verify-site guard returns to the single allowed embed page.

## Out of scope

- Making the outer URL change during in-frame navigation (impossible with an iframe; Docs7 SPA navigation updates only the frame history).
- True reverse proxying (impossible on GitHub Pages).

## Affected files

- agent-context-kit/index.html, agent-context-kit/{guides,reference,concepts}/index.html (deleted), index.html, humans.txt, scripts/verify-site.mjs, AGENTS.md, README.md, docs/tasks/P003-remove-local-documentation-docs7.md, docs/tasks/archive/TASK-0004-embed-docs7-paths-under-agent-context-kit-and-po.md

## Required tests

- Browser check: Docs7 origin root renders the introduction; prefixed origin paths render the SPA 404 view (evidence for the src change).
- `node scripts/verify-site.mjs` PASS; `ackit sync --check` exit 0; `ackit doctor` passed; `ackit scan --ci` exit 0.
- Live check after deploy: /agent-context-kit/ renders Docs7 introduction inside the frame (snapshot, not the 404 view).

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Browser (Chrome DevTools): origin root renders the Docs7 introduction; prefixed origin root and deep paths render the SPA 404 view.
2. `node scripts/verify-site.mjs` — PASS (single-embed guard).
3. `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
4. Live snapshot of cynrath.github.io/agent-context-kit/ after deploy recorded in the PR thread.

## Risks

- In-frame navigation does not change the outer URL (inherent iframe behavior); deep Docs7 links shared from inside the frame still point at docs7.io.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: deep embed dirs deleted; root embed src/canonical switched to the Docs7 origin root; all homepage documentation hrefs collapsed to /agent-context-kit/ (0 docs7.io hrefs, 0 deep embed hrefs); JSON-LD/humans aligned; verify-site PASS.
