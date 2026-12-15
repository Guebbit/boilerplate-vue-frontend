---
source: tests/unit/app/router/frontend-links.spec.ts
generated_at: 2026-12-15T05:29:41.426560+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/frontend-links.spec.ts

## Purpose
A contract test that checks every frontend path the backend links to (in emails and its sitemap) against the real Vue router. If a route is renamed or removed, this test fails. Without it, the break would only show up as a 404 for a reader who clicks a link in an email. The paths come from `contracts/frontend-links.yaml`, which `sync:frontend` hands over.

## Key elements
- **`rules`**: the parsed `contracts/frontend-links.yaml`, read from `process.cwd()`. It has `links` (a map of link kind to path template) and `staticPages` (a list of paths).
- **`beforeAll`**: dynamically imports `@/app/router` once, with a 60s timeout. This keeps the cost of loading the module graph out of the individual tests' budgets.
- **`resolvesToAPage(template)`**: replaces `{id}` and `{token}` style placeholders with `x` and drops any `#` fragment or `?` query. It then calls `router.resolve('/en/<path>')`, or `/en` if the path is empty. It returns true only if at least one record matched and no matched record's `path` contains `catchAll`.
- **Test "every link template is a real page"**: asserts `links` is non-empty. It then checks each kind and expects `[kind, true]`, so a failure names the offending kind.
- **Test "every static sitemap page is a real page"**: does the same for `staticPages`, with the failing page as the label.
- **Mocks**: the guards module (`tryRestoreAuth` resolves, `enforceRouteAccess` returns undefined) and the observability store module (`useObservabilityStore` returns a `captureException` mock) are stubbed via `vi.mock`, using the `@/app/guards/authentications.ts` and `@/infrastructure/observability/store.ts` aliases.

## Relationships
The dependency graph shows no neighbors. In the file itself:
- It imports the real router from `@/app/router` and the `yaml` parser.
- It reads the contract file at runtime.

## Notes
- Guards are not tested here. `router.resolve` never runs them, but importing the router loads the guard modules, so the two modules the router imports at load are mocked. The stubbing follows the same approach as a sibling spec, `router-core.spec.ts`, per the file's comments.
- All paths are resolved under the `/en` locale prefix.
- Only the path has to resolve. Fragments and queries are ignored.
- The tests use `process.cwd()`, so they must run from the repo root, where `contracts/` lives.
