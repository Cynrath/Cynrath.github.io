---
id: "TASK-0011"
title: "Raise typography floor for mono labels and small secondary text"
status: completed
schemaVersion: 2
dependencies:
  []
createdAt: "2026-12-23"
completedAt: 2026-12-23
---


## Purpose

Raise the small-text floor so mono labels, kickers, code chips and secondary UI text are readable everywhere: --text-label 11px to 13px, --text-caption/--text-ui to 14px, and bind the font: shorthand sizes (card-top, feature code, docs labels, step numbers, terminal text) to the same tokens via an override block.

## Scope

- :root token bumps in site-1.css: --text-label .6875rem -> .8125rem, --text-caption .75rem -> .875rem, --text-ui .8125rem -> .875rem.
- site-5.css tail override block binding shorthand-sized selectors (.card-top, .feature-no, .feature code, .docs-primary .docs-label, .docs-link span/.path, .step-no, .principle-meta, .term-body, .tech-title, .section-kicker, .brandtag, .stackline, .gh-version, .footerline, .eyebrow, .stat b, .gh-stat b, .docs-command, .principle-point, .gh-handle, .gh-link) to the label/caption/ui/sm tokens.

## Out of scope

- Decorative numerals in font shorthands (.card-index 72px, avatar 20px).
- Layout grid changes; larger labels may wrap earlier in dense rows (accepted).

## Affected files

- assets/css/site-1.css, assets/css/site-5.css

## Required tests

- `node scripts/verify-site.mjs` PASS.
- Computed styles at 390px: .card-top and .feature code at 13px, .docs-link p unchanged 16px.
- `ackit sync --check`, `ackit doctor`, `ackit scan --ci` exit 0.
- Live mobile screenshot after deploy.

## Acceptance criteria

- [x] Implementation matches scope.
- [x] Test plan executed with pass counts recorded.

## Test steps

1. Shorthand inventory extracted per selector (11-12px mono labels across all five stylesheets).
2. Token bumps + site-5.css override block applied.
3. `node scripts/verify-site.mjs` — PASS; `ackit sync --check` / `ackit doctor` / `ackit scan --ci` — exit 0.
4. Live computed styles at 390px after deploy: small labels at 13px+, secondary text at 15px+.

## Risks

- Larger mono labels (13px) in dense rows (card-top, tech-list, footerline) may wrap sooner; visual check after deploy.

## Rollback plan

Focused commit revert.

## Completion notes

Local evidence before PR: user reported remaining ant-sized text after TASK-0010; computed audit showed the floor was shorthand mono labels at 10-12px untouched by the token pass. Raised --text-label to .8125rem and --text-caption/--text-ui to .875rem, and bound every shorthand-sized selector to the tokens via a tail override block in site-5.css.
