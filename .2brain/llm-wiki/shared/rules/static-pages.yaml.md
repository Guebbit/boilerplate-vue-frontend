---
source: shared/rules/static-pages.yaml
generated_at: 2026-12-15T05:18:02.885958+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/static-pages.yaml

## Purpose
Declares the shell's prose pages (static content pages) and the order they are linked everywhere, such as the footer and cross-links. It is the single list the router and navigation use to know which static pages exist.

## Key elements
- `pages`: ordered list of page names: `terms`, `privacy`, `legal`.
  - Each name is also the route name, with `terms` becoming `StaticTerms`.
  - Each name is also the translation namespace.

## Relationships
- Modules can add their own pages in `src/modules/<module>/static-pages.yaml`, which uses the same format. Those pages follow the ones listed here, ordered by module folder name.
- The router builds one route per entry.
- `shared/rules/browser-storage.yaml` sits next to this file in `shared/rules/`. The content here shows no direct interaction with it.

## Notes
- Adding a page here requires a view's text in both locale files. The name must match the translation namespace.
- List order controls link order across the app, so reordering changes the footer and cross-links.
