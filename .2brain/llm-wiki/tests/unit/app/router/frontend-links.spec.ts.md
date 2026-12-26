---
source: tests/unit/app/router/frontend-links.spec.ts
source_sha256: 879d882f6ece911215f45845d2f0073a015c63888b8646951a4dc172c937a4b2
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:51:14.198927+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/frontend-links.spec.ts

## Purpose
A contract test that checks every frontend path the backend links to (from mail and from its sitemap) resolves to a real page on the actual router. If a route is renamed, this test fails, so readers don't get a 404 from an emailed link. The file is gated with `// requires-module: account, users`.

## Key elements
- **`rules`**: the parsed `contracts/frontend-links.yaml`, read from `process.cwd()`. It has `links` (kind → template), `staffPages` (kind → template) and `staticPages` (list of paths). The file is handed over by `sync:frontend`.
- **Module mocks**: `vi.mock` stubs the guards module (`tryRestoreAuth`, `enforceRouteAccess`) and the observability store module (`useObservabilityStore`). The router imports both at load, but guards aren't under test and `resolve` never runs them.
- **`beforeAll`**: imports the router once, with a 60s timeout, so the module graph load isn't charged to any single test.
- **`resolvesToAPage(template)`**:
  - Replaces `{id}`/`{token}`-style placeholders with `x`.
  - Strips the fragment and query.
  - Resolves `/en/<path>`, or `/en` if the path is empty.
  - Returns true only if at least one route matched and no matched record's path contains `catchAll`.
- **Tests** (`describe('backend links resolve on the router')`):
  - Every `links` template resolves.
  - Every `staffPages` template resolves.
  - Every `staticPages` entry resolves.
  - Each test first asserts its list is non-empty, then compares `[name, result]` to `[name, true]` so a failure names the offending entry.

## Relationships
This file has no tracked graph neighbors. It uses `yaml` to parse the contract and `vitest` as the test runner.

## Notes
- All paths are checked under the `/en` locale prefix only.
- Placeholder values are arbitrary (`x`), so this verifies route shape only, not that a real id or token is valid.
- Only the path part is checked, not the query or fragment.
