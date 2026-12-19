---
source: src/infrastructure/static-pages.ts
source_sha256: 11069362a3414d666decb1f003a8a338ef41432ef48f189972b83fa1dc977a2e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:09:30.902984+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/static-pages.ts

## Purpose
Single source of truth for the site's prose pages (terms, privacy, legal) and for converting a page name into its router route name. The router, footer, and pages that cross-link siblings all read from here, so the mapping lives in one place.

## Key elements
- `STATIC_PAGES`: the list of static page names, re-exported from `STATIC_PAGE_NAMES` in `./static-pages.generated`. The order is the order used for linking everywhere (footer, cross-links).
- `StaticPageName`: type for one entry of `STATIC_PAGES`, derived from its element type.
- `staticPageRouteName(page)`: returns the route name by prefixing `Static` to the page name with its first letter capitalized. For example, `terms` becomes `StaticTerms`.

## Relationships
No dependency-graph neighbors are listed. The doc comment says the router, the footer, and the pages that cross-link siblings consume this module.

## Notes
- The actual page names come from the generated file, so the list and the `StaticPageName` type change when that file is regenerated, not by editing this one.
- `staticPageRouteName` only builds the string. The route named `Static<Name>` must be declared in the router for it to resolve.
