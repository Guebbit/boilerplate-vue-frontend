---
source: src/infrastructure/static-pages.ts
source_sha256: 11069362a3414d666decb1f003a8a338ef41432ef48f189972b83fa1dc977a2e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:12:52.289785+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/static-pages.ts

## Purpose
Single source of truth for the site's prose pages (terms, privacy, legal) and for the formula that maps a page name to its router route name. The router, the footer, and pages that cross-link their siblings all read from here, so the mapping isn't duplicated.

## Key elements
- `STATIC_PAGES`: the ordered list of static page names, re-exported from `STATIC_PAGE_NAMES` in `./static-pages.generated`. The order is the one used everywhere the pages are linked (footer, cross-links).
- `StaticPageName`: type, the union of element types of `STATIC_PAGES` (`(typeof STATIC_PAGES)[number]`).
- `staticPageRouteName(page)`: returns the router route name for a page by prefixing `Static` and capitalising the first letter, e.g. `terms` becomes `StaticTerms`.

## Relationships
- The dependency graph lists no neighbors for this file.
- Its module doc says the router, the footer, and static pages that link to sibling pages read from it. None of these consumers appear in the graph.

## Notes
- The page names come from the generated module `./static-pages.generated`, so changes to the page set happen there (or in whatever generates it), not in this file.
- `staticPageRouteName` only builds a string. The route names must be declared in the router to match the `Static<Name>` convention.
- It assumes non-empty page names because it reads `page[0]`.
