---
source: shared/rules/static-pages.yaml
generated_at: 2026-12-14T08:00:20.220254+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/static-pages.yaml

## Purpose
Declares the shell's prose pages (static content such as terms, privacy, legal) and the order in which they are linked throughout the app, for example in the footer and in cross-links.

## Key elements
- `pages`: ordered list of page names. Currently `terms`, `privacy`, `legal`.

## Relationships
- Modules can add their own pages in `src/modules/<module>/static-pages.yaml`, using the same format. Those pages follow the ones listed here, ordered by module folder name.
- `shared/rules/browser-storage.yaml` is a neighbor in the same rules directory. The file content shows no direct interaction with it.

## Notes
- Each name is also its route name (`terms` becomes `StaticTerms`) and its translation namespace.
- Adding a page here requires a view's text in both locale files. The router builds one route per entry.
- List order determines link order everywhere.
