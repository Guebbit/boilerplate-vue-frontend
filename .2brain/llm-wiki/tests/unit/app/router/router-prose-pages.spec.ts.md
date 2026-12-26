---
source: tests/unit/app/router/router-prose-pages.spec.ts
source_sha256: 5743cc5e7cf83b743394e15ecfeaee495641c4c4ada568fd4493e505ab133e20
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:27:11.474431+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/router-prose-pages.spec.ts

## Purpose
Unit test that pins the route-naming formula for the static prose pages (terms, privacy, legal). It was split out of `router-core.spec.ts`. The routes belong to the modules that ship the pages, and this tier ships none. So the test covers only the name formula that the footer and cross-links use to build links, whether or not a route is registered.

## Key elements
- `describe('static prose pages')` contains a single `it.each` table:
  - `terms` → `StaticTerms`
  - `privacy` → `StaticPrivacy`
  - `legal` → `StaticLegal`
- Each case asserts two things:
  - `STATIC_PAGES` contains the page slug.
  - `staticPageRouteName(page)` returns the expected route name.

## Relationships
- The file has no graph neighbors. It is self-contained and no router instance or page module is involved.
- It imports `STATIC_PAGES` and `staticPageRouteName` from `@/infrastructure/static-pages.ts`, which are the only code under test.

## Notes
- The name is computed as `'Static' + page[0].toUpperCase() + page.slice(1)`. All navigation to these pages is by name.
- An off-by-one error in that expression (for example `Staticlegal` instead of `StaticLegal`) is invisible to TypeScript. It would only show up as a dead link, which is why this test exists.
- Adding a new prose page means adding a row to the table here.
