---
source: shared/rules/static-pages.yaml
generated_at: 2026-12-19T04:30:24.055959+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/static-pages.yaml

## Purpose
Declares the shell's prose pages (static content pages) and the order in which they are linked everywhere, such as the footer and cross-links. It is the single list the router and the page links are built from.

## Key elements
- `pages`: ordered list of page names: `terms`, `privacy`, `legal`.

## Relationships
- Modules can add their own pages in `src/modules/<module>/static-pages.yaml`, using the same format. Those pages follow the ones listed here, ordered by module folder name. These per-module files are not graph neighbors.
- `shared/rules/browser-storage.yaml` is a neighbor in the same rules folder. The file content shows no direct interaction with it.

## Notes
- A page name is also its route name (`terms` becomes `StaticTerms`) and its translation namespace.
- Adding an entry requires a view's text in both locale files. The router builds one route per entry.
- Reordering entries changes the link order across the app.
