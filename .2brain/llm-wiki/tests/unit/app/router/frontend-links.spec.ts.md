---
source: tests/unit/app/router/frontend-links.spec.ts
generated_at: 2026-12-14T08:58:37.209364+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/frontend-links.spec.ts

## Purpose
A contract test that checks every frontend path the backend links to (in mail and in its sitemap) against the real router. The paths come from `contracts/frontend-links.yaml`, which `sync:frontend` hands over. A renamed route therefore fails this test instead of causing a 404 for a reader.

## Key elements
- **`rules`**: the parsed `contracts/frontend-links.yaml`, read from `process.cwd()` with `yaml`'s `parse`. Its shape is `{ links: Record<string, string>; staticPages: string[] }`.
- **`vi.mock` stubs**: the guards module (`tryRestoreAuth`, `enforceRouteAccess`) and the observability store (`useObservabilityStore`), mocked via the `@/app/guards/authentications.ts` and `@/infrastructure/observability/store.ts` aliases. They are stubbed because importing the router loads these modules. The guards are not under test.
- **`beforeAll`**: dynamically imports `@/app/router` once, with a 60s timeout, so the module-graph cost falls outside any test's budget.
- **`resolvesToAPage(template)`**:
  - Replaces `{id}`/`{token}`-style placeholders with `x`.
  - Strips the fragment and query.
  - Resolves `/en/<path>` (or `/en` when the path is empty) with `router.resolve`.
  - Returns true only if at least one route matched and no matched record's path contains `catchAll`.
- **Tests**:
  - "every link template is a real page" iterates `rules.links`.
  - "every static sitemap page is a real page" iterates `rules.staticPages`.
  - Both assert the list is non-empty. They compare `[name, result]` to `[name, true]` so a failure names the offending entry.

## Relationships
- Imports the real router through the `@/app/router` alias.
- Replaces the auth guards and the observability store with mocks, because importing the router pulls them in.

## Notes
- Only the path is checked. Query strings and fragments are ignored.
- Paths are always resolved under the `/en` locale prefix.
- `resolve` does not run guards, so access rules are not covered.
- A link counts as broken if it falls through to a catch-all route, even though the router would still resolve it.
