---
source: src/infrastructure/static-pages.ts
generated_at: 2026-12-14T10:00:53.139628+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/static-pages.ts

## Purpose
Single source of truth for the site's prose pages (terms, privacy, legal) and for the rule that turns a page name into its router route name. The router, the footer, and pages that cross-link their siblings all read from here so the mapping is defined in one place.

## Key elements
- `STATIC_PAGES`: the list of static page names, re-exported from `STATIC_PAGE_NAMES` in `./static-pages.generated`. Its order is the order used for linking everywhere (footer, cross-links).
- `StaticPageName`: type for one entry of `STATIC_PAGES`, derived from `(typeof STATIC_PAGES)[number]`.
- `staticPageRouteName(page)`: returns the router route name by prefixing `Static` to the page name with its first letter capitalized (`terms` becomes `StaticTerms`).

## Relationships
- No graph neighbors are listed for this file.
- The module doc names the router, the footer, and the static pages as consumers of this module.
- It imports `STATIC_PAGE_NAMES` from `./static-pages.generated`.

## Notes
- The actual list of pages lives in the generated file. Edit that source or generator rather than this file to add or remove pages.
- `staticPageRouteName` returns a plain `string`, not a literal type. The router must declare route names matching the `Static<Capitalized>` pattern, and nothing here checks that they do.
