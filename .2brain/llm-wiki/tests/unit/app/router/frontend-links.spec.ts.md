---
source: tests/unit/app/router/frontend-links.spec.ts
source_sha256: 06bd8415d9ea8dda30eedf3af5188b6f3b23ebcb01d8c1255a1c37522f88b5a3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:38:49.016159+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/frontend-links.spec.ts

## Purpose
A contract test that checks every frontend path the backend links to (in mail and in its sitemap) against the real router. The paths come from `contracts/frontend-links.yaml`, which `sync:frontend` hands over. If a route is renamed, this test fails instead of readers getting a 404 from an emailed link.

## Key elements
- **`rules`**: the parsed `contracts/frontend-links.yaml`, read from `process.cwd()`. It has `links` (a map of kind to path template) and `staticPages` (a list of paths).
- **`vi.mock` stubs**: the guards module (`tryRestoreAuth`, `enforceRouteAccess`) and the observability store module (`useObservabilityStore`) are stubbed. The router imports them at load time, and the guards are not under test.
- **`beforeAll`**: dynamically imports the router module once, with a 60 s timeout, so the module-graph load cost stays out of the individual tests.
- **`resolvesToAPage(template)`**:
  - Replaces `{id}` and `{token}` placeholders with `x`.
  - Drops the query string and fragment.
  - Prefixes the path with `/en/` (or `/en` if the path is empty).
  - Resolves the result with the router.
  - Returns true only if the result matched at least one record and none of the matched records has a path containing `catchAll`.
- **Tests**:
  - "every link template is a real page" covers each key in `rules.links`.
  - "every static sitemap page is a real page" covers each entry in `rules.staticPages`.
  - Both first assert that the list is non-empty.
  - Both compare `[name, result]` to `[name, true]`, so a failure names the offending kind or page.

## Relationships
This file has no tracked dependency-graph neighbors. It is a standalone spec that exercises the application router through dynamic import and is run by the test runner (vitest).

## Notes
- Only the path is checked. Query strings and fragments are stripped, and placeholder values are not validated.
- Paths are always resolved under the `/en` locale prefix.
- The catch-all check relies on the matched record's `path` containing the string `catchAll`.
