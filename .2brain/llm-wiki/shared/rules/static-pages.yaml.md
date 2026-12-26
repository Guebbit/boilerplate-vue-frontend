---
source: shared/rules/static-pages.yaml
source_sha256: f606e44a4bcfaa2477612e0aed4245dd7b97998f344ad451e51da0b22dec0696
context_sha256: e7accdc4183ef9aefcef418ec5b47271659ddba717f6fce0c0a8a00a40e050f4
generated_at: 2026-12-24T23:28:16.895969+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/static-pages.yaml

## Purpose
Declares the shell's prose (static) pages and the order in which they are linked everywhere, such as the footer and cross-links. It is the single list the router and link generators work from.

## Key elements
- `pages`: ordered list of page names: `terms`, `privacy`, `legal`.
- Each name is also the route name (`terms` becomes `StaticTerms`) and the translation namespace.

## Relationships
- Modules can add their own pages in `src/modules/<module>/static-pages.yaml`, using the same format. Those pages follow the ones listed here, ordered by module folder name.
- The router builds one route per entry.
- `scripts/audit/unused-locale-keys/SKILL.md` is a graph neighbor. Each page's translation namespace lives in the locale files, so the unused-locale-keys audit relates to the keys these pages use.

## Notes
- Adding a page here requires a view's text in both locale files.
- Order in this list sets link order across the site, so reordering changes the footer and cross-links.
