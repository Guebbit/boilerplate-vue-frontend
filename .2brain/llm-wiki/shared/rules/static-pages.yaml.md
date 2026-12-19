---
source: shared/rules/static-pages.yaml
generated_at: 2026-12-19T06:07:33.916045+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/static-pages.yaml

## Purpose
Declares the ordered list of the shell's static prose pages (`terms`, `privacy`, `legal`). The order defined here is the order in which the pages are linked everywhere, such as the footer and cross-links.

## Key elements
- `pages`: a YAML list of page names, in order:
  - `terms`
  - `privacy`
  - `legal`

## Relationships
This file has no graph neighbors. The comments in the file describe conventions that other parts of the app follow:
- A module can add its own pages in `src/modules/<module>/static-pages.yaml`, using the same format. Those pages come after the pages listed here, ordered by module folder name.
- The router builds one route per entry.
- Each page needs a view's text in both locale files.

## Notes
- Each name does double duty. It is the route name (`terms` becomes `StaticTerms`) and the translation namespace.
- Adding an entry here requires adding the view's text to both locale files.
- Reordering entries changes the link order everywhere the pages are listed.
