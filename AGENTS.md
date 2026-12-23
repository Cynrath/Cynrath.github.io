# AGENTS.md

<!-- ackit:managed:start (codex) -->
# ACKit canonical workflow

- Docs-first, task-first: keep one active task under docs/tasks/ with a single `[~]` checklist item.
- Complete tasks only with recorded evidence; then continue with the next dependency-ready task.
- Prefer ACKit MCP for project queries. Use the repository-built CLI for operations the active profile does not expose.
- Run `ackit doctor` and `ackit scan --ci` as standing quality gates.
- Offline-first: never send repository content to external services.
<!-- ackit:managed:end (codex) -->

Repository contract for agents working in `Cynrath.github.io`. UID: canonical
source for agent instructions in this repository; `CLAUDE.md`, `GEMINI.md` and
`.github/copilot-instructions.md` are ACKit-managed shims that point here.

## Repository at a glance

- Static landing page only: plain HTML/CSS/JS, no build step, served by
  GitHub Pages from `main` at `https://cynrath.github.io/`.
- Keep the site lightweight and framework-free. No backend, database,
  authentication, secrets, or private data of any kind.

## Documentation

- No product documentation is published from this repository. ACKit and
  bridge documentation is canonical on Docs7 at
  `https://cynrath-agent-context-kit.docs7.io/agent-context-kit/`
  (bridge guide: `guides/spec-kit-bridge` under that prefix). Do not
  recreate local documentation trees or docs generator scripts.
- Sole exception: `agent-context-kit/index.html` is a single
  full-viewport iframe embed of the Docs7 origin root; Docs7's in-frame
  sidebar handles navigation (the address bar stays on
  /agent-context-kit/). Deep links use `?page=<docs7-route>` on the embed
  URL (initial-load routing only; cross-origin frames cannot sync the
  outer URL during in-frame navigation). GitHub Pages is static-only and cannot
  reverse-proxy a path prefix; do not attempt proxy/rewrite
  configuration for this domain. Other `/agent-context-kit/*` subpaths
  return 404.
- The root page and the embed page load the Context7 chat widget
  (`https://context7.com/widget.js`, library `/cynrath/agent-context-kit`).
- Hero badges (shields.io) show live npm versions and GitHub stars; the
  install pins, JSON-LD and llms version claims remain manual and are
  guarded for internal consistency by `scripts/verify-site.mjs`.
- Context7 Ask is installed site-wide: verification meta + hidden search
  note on every page (index, embed, 404) and `## Search` sections in both
  llms files; the endpoint lives in one constant in
  `scripts/verify-site.mjs`. GitHub Pages cannot send the optional `Link`
  response header.

## Change flow

- Land changes through a short-lived branch and a pull request with the
  required `docs-integrity` check green (`node scripts/verify-site.mjs` +
  `git diff --check`). Direct pushes to `main` are rejected by repository
  rules.
- After merging, delete the feature branch locally and remotely. Never
  leave side branches behind.
- Keep `index.html`, `llms.txt`, `llms-full.txt`, `humans.txt` and
  `404.html` Docs7/version claims in sync when URLs change; `sitemap.xml`
  contains only the root URL.

## Verification

Run before opening a PR and after landing:

```bash
node scripts/verify-site.mjs
git diff --check
ackit doctor
ackit sync --check
ackit scan --ci
ackit readiness
```

`verify-site.mjs` is the CI gate: it asserts the landing-page surface, the
Docs7 links and widget, the single embed page, and that no local
documentation trees or generator scripts return.

## ACKit workflow

- This repository is ACKit-managed (`.ackit/`): `ackit init` owns the
  managed regions in `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` and
  `.github/copilot-instructions.md`; `ackit sync` reconciles them and never
  overwrites content outside the markers.
- Significant changes are recorded task-first in `docs/tasks/` (current:
  P003). Use `ackit task` for new work that ACKit should track.
- `ackit status` is the canonical read-only snapshot (blockers, freshness,
  next actions). Prefer the Context7/Docs7 CLI reference for exact command
  behavior instead of guessing flags.

## Records

- When behavior changes, update the affected task notes and this file in the
  same change instead of leaving legacy statements in documentation.
- Historical task records describe their own point in time; append an
  update note when they are superseded rather than rewriting history.
