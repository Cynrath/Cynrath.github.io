---
id: "TASK-0012"
title: "Simplify homepage cards, add navbar scroll animation, enlarge hero badges"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

De-cardify the root homepage (work/feature/docs cards become hairline editorial rows, decorative card layers removed), add a DeepSeek-Harness-style navbar scroll state (shrink + blur + hairline border), enlarge the shields.io hero badges to 28px and add npm download-count badges for ACKit and the bridge.

## Scope

- site-5.css tail override block: work/feature/docs/github-profile cards lose boxes (transparent, hairline bottom border, no radius/shadow/hover lift); decorative card-visual/card-index/pseudo glows hidden; feature code and docs path become static flow content.
- Navbar scroll state: .topbar transitions height/background/border; .topbar.scrolled shrinks to 62px with stronger blur and hairline border; tiny scroll toggle appended to cynrath-main.js; reduced-motion disables the transition.
- Hero badges: height 20px -> 28px, gap 10px; add shields npm/d18m download badges for ACKit and the bridge (d18m = last-18-months downloads; shields redirects legacy npm/dt there).

## Out of scope

- Hero console mock and principles interactive section (kept as-is).
- Layout grid restructuring or copy changes.

## Affected files

- index.html, assets/css/site-5.css, assets/js/cynrath-main.js, scripts/verify-site.mjs

## Required tests

- `node scripts/verify-site.mjs` PASS (download badge + scrolled-toggle guards).
- Desktop + mobile screenshots: hero with 28px badges, de-cardified feature/docs rows, navbar scrolled state at 62px.
- `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. DSH GUI inspection: connected app shell not reachable from the MCP browser profile (401) and the shipped bundle exposes no readable scroll handler; implemented the standard pattern the user described (shrink + blur + hairline on scroll).
2. shields endpoints: npm/d18m returns 200 SVG (ACKit downloads: 3.7k, bridge: 807 at check time).
3. `node scripts/verify-site.mjs` — PASS; `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
4. Live screenshots after deploy: hero badges at 28px, navbar scrolled state, de-cardified rows.

## Risks

- De-cardified rows rely on generous spacing; dense feature list may wrap more on mobile (visual check).

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: tail override block in site-5.css strips card boxes/glows and adds .topbar.scrolled state; scroll toggle appended to cynrath-main.js; badge row enlarged to 28px with d18m download badges for both packages; verify-site guards the new badges and the scrolled toggle.

Correction (TASK-0013): the de-cardify overrides were reverted at the user's request — card sections and their original boxed card styling are restored exactly as before TASK-0012. The navbar scroll state, enlarged badges and download badges from TASK-0012 stay.

Correction (TASK-0014): the navbar scroll state was also reverted (CSS block and JS toggle removed, .topbar back to its original static gradient bar), and the 20 feature article cards were deleted from the homepage to simplify it (their CSS rules cleaned up too). Badges and download badges stay.
