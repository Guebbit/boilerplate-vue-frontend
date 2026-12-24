---
source: shared/rules/static-pages.yaml
source_sha256: f606e44a4bcfaa2477612e0aed4245dd7b97998f344ad451e51da0b22dec0696
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:17:39.262659+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/static-pages.yaml

## Purpose
Declares the shell's prose pages (static content such as terms, privacy and legal) and fixes the order in which they're linked everywhere, including the footer and cross-links.

## Key elements
- `pages`: an ordered list of page names. The current entries are `terms`, `privacy` and `legal`.

## Relationships
No graph neighbors. The comments in the file describe these conventions:
- Modules can add their own pages in a `static-pages.yaml` file under `src/modules/<module>/`, in the same format. Those pages come after the ones listed here, ordered by module folder name.
- The router builds one route per entry.
- Each name is also a route name and a translation namespace.

## Notes
- A page name does three jobs. It is the route name (`terms` becomes `StaticTerms`), it is the translation namespace, and its position sets the link order.
- Adding an entry requires a view's text in both locale files.
- To reorder links, reorder the list.
