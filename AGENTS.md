# AGENTS.md

Repository contract for agents working in `Cynrath.github.io`.

## What this repository is

- Static landing page only: plain HTML/CSS/JS, no build step, served by GitHub Pages from `main`.
- No product documentation is published from this repository. ACKit and bridge documentation is canonical on Docs7 at `https://cynrath-agent-context-kit.docs7.io/agent-context-kit/` (bridge guide: `/guides/spec-kit-bridge` under that prefix). Do not recreate local documentation trees or docs generator scripts.
- Sole exception: `agent-context-kit/index.html` is a single full-viewport iframe embed of the Docs7 origin. GitHub Pages is static-only and cannot reverse-proxy a path prefix; do not attempt proxy/rewrite configuration for this domain. Embed subpaths return 404.
- The root page and the embed page load the Context7 chat widget (`https://context7.com/widget.js`, library `/cynrath/agent-context-kit`).

## Change flow

- Land changes through a short-lived branch and a pull request with the required `docs-integrity` check green (`node scripts/verify-site.mjs` + `git diff --check`). Direct pushes to `main` are rejected by repository rules.
- After merging, delete the feature branch locally and remotely. Never leave side branches behind.
- Keep `index.html`, `llms.txt`, `llms-full.txt`, `humans.txt` and `404.html` Docs7/version claims in sync when URLs change; `sitemap.xml` contains only the root URL.

## Records

- Significant changes are recorded in `docs/tasks/` (current: P003). When behavior changes, update task notes and this file instead of leaving legacy statements in documentation.
