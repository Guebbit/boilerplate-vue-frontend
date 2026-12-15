---
source: shared/rules/static-pages.yaml
generated_at: 2026-12-14T09:48:10.401696+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/static-pages.yaml

## Purpose
Declares the shell's prose pages (static content such as terms, privacy and legal) and their order. That order is used everywhere the pages are linked, such as the footer and cross-links.

## Key elements
- `pages`: an ordered list of page names. It currently holds `terms`, `privacy` and `legal`.
- Each name does two jobs. It is the route name (`terms` becomes `StaticTerms`), and it is the translation namespace for the page's text.

## Relationships
- `scripts/audit/unused-locale-keys/SKILL.md` is a related file in the graph. Because each page name is a translation namespace, the locale keys under these namespaces are probably relevant to that audit. The file content does not show how the two connect.
- Modules can add their own pages in `src/modules/<module>/static-pages.yaml`, which uses the same format. Module pages come after the pages in this file and are ordered by module folder name. These module files are not graph neighbors.
- The router builds one route per entry.

## Notes
- A new entry needs the view's text in both locale files, so adding a name here is not enough on its own.
- Reordering entries changes the link order in the footer and cross-links.
