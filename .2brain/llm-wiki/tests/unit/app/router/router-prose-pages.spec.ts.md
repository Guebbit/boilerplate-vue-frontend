---
source: tests/unit/app/router/router-prose-pages.spec.ts
generated_at: 2026-12-14T08:59:09.875058+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/router-prose-pages.spec.ts

## Purpose
A Vitest unit spec that pins the route-naming formula for the static prose pages (`terms`, `privacy`, `legal`). It was split out of `router-core.spec.ts` because the actual routes belong to the modules that ship the pages, and this test tier ships none. What it verifies is the name-building formula that the footer and cross-links use to link to these pages, whether or not a route exists.

## Key elements
- `describe('static prose pages')`: the single suite in the file.
- `it.each` table, declared `as const`, with three cases: `terms` → `StaticTerms`, `privacy` → `StaticPrivacy`, `legal` → `StaticLegal`. Each case asserts two things:
  - `STATIC_PAGES` contains the page slug.
  - `staticPageRouteName(page)` returns the expected route name.

## Relationships
- The file has no graph neighbors.
- It imports `STATIC_PAGES` and `staticPageRouteName` from `@/infrastructure/static-pages.ts`, the module under test.

## Notes
- The route name is computed as `'Static' + page[0].toUpperCase() + page.slice(1)`, and navigation to these pages is always by name. A bug in that expression (for example `Staticlegal` instead of `StaticLegal`) is invisible to TypeScript and only shows up as a dead link. This is the reason the test exists.
- The test does not check that routes are registered. It only checks the name formula and slug membership in `STATIC_PAGES`.
- Adding a new prose page means adding a row to the table here if you want its name pinned. The file does not enumerate `STATIC_PAGES` automatically.
