---
source: tests/unit/app/router/router-prose-pages.spec.ts
generated_at: 2026-12-15T05:29:48.626006+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/router-prose-pages.spec.ts

## Purpose
Unit test that pins the route-naming formula for the static prose pages (`terms`, `privacy`, `legal`). It was split out of `router-core.spec.ts`. The routes themselves belong to the modules that ship the pages, and this tier ships none. So the test covers only the name formula, which the footer and cross-links use whether or not a route exists.

## Key elements
- `describe('static prose pages')`: the only suite in the file.
- `it.each` table, with `as const` typing:
  - `terms` → `StaticTerms`
  - `privacy` → `StaticPrivacy`
  - `legal` → `StaticLegal`
- Each case asserts two things:
  - `STATIC_PAGES` contains the page.
  - `staticPageRouteName(page)` returns the expected name.

## Relationships
- No graph neighbors are listed for this file. It imports `STATIC_PAGES` and `staticPageRouteName` from `@/infrastructure/static-pages.ts`, which are the only code under test. Despite the file name, it imports no router code.

## Notes
- The name is computed as `'Static' + page[0].toUpperCase() + page.slice(1)`, and all navigation to these pages is by name. A bug in that expression (for example `StaticLegal` becoming `Staticlegal`) is invisible to TypeScript and only shows up as a dead link, which is why the test exists.
- Adding a new prose page does not extend this test automatically. A new row must be added to the `it.each` table.
