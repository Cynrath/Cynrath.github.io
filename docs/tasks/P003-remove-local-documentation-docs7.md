# P003 — Remove local documentation trees; Docs7 canonical

## Goal
Remove all locally published product documentation from this repository. The site is a landing page only; canonical ACKit and bridge documentation live on Docs7 (https://cynrath-agent-context-kit.docs7.io/) and in the product repositories. No redirect stubs or other legacy leftovers.

## Scope
- Delete the `agent-context-kit/` and `ackit-spec-kit-bridge/` trees, including shared theme assets.
- Delete `scripts/sync-ackit-docs.mjs` and `scripts/sync-ackit-spec-kit-bridge-docs.mjs`.
- Point homepage, `llms.txt`/`llms-full.txt`, `humans.txt` and `404.html` documentation links at Docs7 (ACKit root, guides/reference/concepts pages, and the bridge guide).
- Reduce `sitemap.xml` to the root URL; slim `scripts/verify-site.mjs` to landing-page integrity plus absence-of-local-docs guards.
- Old `/agent-context-kit/*` and `/ackit-spec-kit-bridge/*` URLs will return 404 (accepted; no redirects).
- Supersedes the sitemap-coverage part of P002.

## Acceptance criteria and verification
- No documentation trees or generator scripts remain in the tracked tree.
- Root page links Docs7 for ACKit and the bridge guide; no local documentation links anywhere in published surfaces.
- `node scripts/verify-site.mjs` and `git diff --check` pass.
- `ackit doctor` passes.

## Evidence
- `node scripts/verify-site.mjs` — PASS (exit 0): "landing page only; ACKit + bridge docs canonical on Docs7, no local documentation trees".
- `git diff --check` — exit 0.
- `ackit doctor` — all checks passed.
- Tracked-tree grep: no local documentation hrefs remain; the stale host strings appear only as guard constants in `scripts/verify-site.mjs`.
- Follow-up: Context7 chat widget added to the root landing page (library `/cynrath/agent-context-kit`, site violet accent). An iframe embed of Docs7 was considered and rejected: Docs7 already ships Ask AI, and iframe deep-link/refresh behavior is worse than the external Docs7 links.
- Follow-up: enabling the Docs7 path-based custom domain (`/agent-context-kit`) rebased the Docs7 site under that prefix on its origin host; all site Docs7 links were updated to the prefixed URLs. GitHub Pages cannot reverse-proxy the path prefix (static hosting only), so external links remain the mechanism.
- Follow-up: added `agent-context-kit/index.html` as a single full-viewport iframe embed of the Docs7 origin so the legacy `/agent-context-kit` URL renders the docs in-frame (no owned domain, so a true reverse proxy is not available). Homepage links stay direct external Docs7 links; the Context7 chat widget is loaded on both the root page and the embed page. Embed subpaths still 404.
- Follow-up: embed deep links via `?page=<route>` initial-load routing (TASK-0006); live outer-URL sync during in-frame navigation is impossible cross-origin.
- Follow-up: homepage Docs7 links stay same-domain via the single `/agent-context-kit/` iframe embed (deep embed pages were removed as unnecessary in TASK-0005; Docs7 sidebar navigation works inside the frame and the address bar stays on /agent-context-kit/).
- Follow-up: Context7 Ask installed (verification meta + hidden search note on index/embed/404, Search sections in llms files; tracked as TASK-0003). The Link response header step is not possible on GitHub Pages.
- Follow-up: ACKit section trimmed to head+install and docs section to head+actions (TASK-0017); embed ?page= routing stays for direct URLs.
