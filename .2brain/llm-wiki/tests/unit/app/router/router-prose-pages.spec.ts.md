---
source: tests/unit/app/router/router-prose-pages.spec.ts
generated_at: 2026-12-19T04:38:56.438284+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/router-prose-pages.spec.ts

## Purpose
Unit test that pins the route-naming formula for the static prose pages (terms, privacy, legal). It was split out of `router-core.spec.ts`. The routes themselves belong to the modules that ship the pages, and this tier ships none. So the test covers only the name formula, which the footer and cross-links use to build links whether or not a route exists.

## Key elements
- `describe('static prose pages')`: the single suite.
- `it.each` table, declared `as const`, of `[page, expectedName]` pairs:
  - `terms` → `StaticTerms`
  - `privacy` → `StaticPrivacy`
  - `legal` → `StaticLegal`
- Each case asserts two things:
  - `STATIC_PAGES` contains the page.
  - `staticPageRouteName(page)` returns the expected name.

## Relationships
- The dependency graph lists no neighbors for this file.
- It imports `STATIC_PAGES` and `staticPageRouteName` from `@/infrastructure/static-pages.ts`, which are the only code under test.
- It does not import the router or any page modules.

## Notes
- The name is computed as `'Static' + page[0].toUpperCase() + page.slice(1)`, and all navigation to these pages goes by name. An off-by-one error (for example `Staticlegal` instead of `StaticLegal`) would pass the TypeScript compiler and only show up as a dead link, so the test exists to catch it.
- Adding a new prose page means adding a row to the `it.each` table. The table is hard-coded and is not derived from `STATIC_PAGES`.
