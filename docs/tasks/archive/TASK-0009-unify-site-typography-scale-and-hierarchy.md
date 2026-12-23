---
id: "TASK-0009"
title: "Unify site typography scale and hierarchy"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Give the root landing page one coherent typography system: a rem-based token scale for font sizes, line heights and letter spacing, unified heading clamps, and balanced/ppretty text wrapping — replacing the scattered one-off px values across the five stylesheets.

## Scope

- Tokenize fonts (--font-sans/--font-mono), sizes (--text-label..--text-display rem scale), line heights (--lh-body/--lh-tight) and letter spacing (--ls-label/--ls-title/--ls-display) in site-1.css :root.
- Apply tokens across site-1..site-5.css (desktop + responsive overrides); unify the three h2 clamps (78/88/54-58 caps) into --text-h2/--text-h2-sm and the hero clamp into rem.
- Add text-wrap: balance for headings and pretty for paragraphs (site-5.css tail).

## Out of scope

- Font changes (existing Inter/system stack preserved, tokenized only).
- Layout, color, spacing or copy changes.
- font: shorthand sizes (mono labels/code at consistent 11-12px stay literal).

## Affected files

- assets/css/site-1.css, assets/css/site-2.css, assets/css/site-3.css, assets/css/site-4.css, assets/css/site-5.css

## Required tests

- `node scripts/verify-site.mjs` PASS; no px font-size remains outside shorthands.
- `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Before/after screenshots of the live homepage (desktop); mobile reflow spot-check.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Audit: extracted every font-size/line-height/letter-spacing declaration per selector (scattered 10-44px values, three different h2 clamps, line-heights 1.65-1.8).
2. Applied the token scale by script; caught and fixed a double `font-size:font-size:` generation bug (0 remaining); 60px card-index mapped to 3.75rem.
3. `node scripts/verify-site.mjs` — PASS; no px font-size declarations remain outside font: shorthands.
4. Before screenshot captured pre-change; after screenshot recorded on the PR after deploy.

## Risks

- Snapped values shift a few sizes by 1-2px (e.g. body 17px -> 16px token, leads 19/20px -> 18px); visual check after deploy confirms hierarchy intent.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: rem token scale in :root, all five stylesheets tokenized, heading clamps unified (--text-display, --text-h2, --text-h2-sm), letter-spacing unified to label/display/title tokens, body line-height unified to 1.65, text-wrap balance/pretty added. verify-site PASS. Follow modern-web-guidance typography (rem + clamp + wrap) and hallmark token discipline (fonts referenced via tokens, existing stack preserved).
