<div align="center">

# Cyranth GitHub Pages

**Static landing page for the Cyranth developer identity.**

The site is intentionally simple and framework-free: plain HTML, CSS, JavaScript, and SVG served directly by GitHub Pages.

<p>
  <img alt="Static site" src="https://img.shields.io/badge/site-static-111827">
  <img alt="No build" src="https://img.shields.io/badge/build-none-16a34a">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/deploy-GitHub%20Pages-0969da?logo=github">
</p>

</div>

---

## Overview

This repository contains the public Cyranth landing page.

| Area | Details |
| --- | --- |
| Hosting | GitHub Pages |
| Build step | None |
| Main assets | HTML, CSS, JavaScript, SVG |
| SEO files | `robots.txt`, `sitemap.xml` |
| Featured project | [AgentContextKit](https://github.com/Cynrath/agent-context-kit) |

Product-specific installation, commands, architecture, development status, and release information belong in the AgentContextKit repository rather than this site repository.

---

## Local Preview

```bash
py -m http.server 8080
```

Open `http://localhost:8080`.

---

## Deployment

GitHub Pages serves the site from the repository's configured source.

---

## Repository Rules

- Keep the site lightweight and framework-free unless there is a clear reason to change that architecture.
- Keep product implementation documentation in the relevant product repository.
- Do not add private client data, credentials, private infrastructure details, or unnecessary personal contact information.

## Documentation

No product documentation is published from this repository anymore. ACKit
documentation is canonical on Docs7
(https://cynrath-agent-context-kit.docs7.io/agent-context-kit/, including the Spec Kit Bridge
guide); source and releases live in the product repositories. This
repository is only the landing page plus `scripts/verify-site.mjs`, which
guards link, version and sitemap integrity for the pages that remain. The
root page and the embed pages also load the Context7 chat widget (library
`/cynrath/agent-context-kit`) so readers can ask about ACKit without leaving
the landing page. The pages under `/agent-context-kit/` are full-viewport
iframe embeds of the Docs7 origin, mirroring exactly the Docs7 paths linked
from the homepage (each canonicalizes to its origin); GitHub Pages cannot
reverse-proxy a path prefix, so other subpaths still return 404. Homepage
documentation links stay on cynrath.github.io embed pages instead of
leaving for docs7.io.

```bash
node scripts/verify-site.mjs
```

Root `index.html`, `llms.txt` and `llms-full.txt` are maintained separately;
update their current install/version claims in the same change. The integrity
gate checks them against the bridge version and the root ACKit version claims. Keep historical changelog
numbers, supported minima, design assets and canonical URLs intact.

## Branch governance

- `main` changes land via pull request with exact-head `docs-integrity` green
  (`node scripts/verify-site.mjs` + `git diff --check`); direct `main` pushes
  are no longer the normal workflow.
- Release flow: push a branch, open a PR,
  wait for `docs-integrity`, then merge with linear history and delete the branch afterwards (locally and remotely); never leave side branches behind. See `AGENTS.md`.
