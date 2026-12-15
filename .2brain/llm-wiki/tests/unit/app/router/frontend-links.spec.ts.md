---
source: tests/unit/app/router/frontend-links.spec.ts
source_sha256: eb0ea59f1982f1a85877f92398f29972865c27897adfc1a10369f33bc8dea589
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:12:57.529966+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/frontend-links.spec.ts

## Purpose
A contract test that checks every path the backend links to (from mail and from its sitemap) still resolves to a real page on the frontend router. The paths are listed in `contracts/frontend-links.yaml`, which `sync:frontend` hands over. The aim is to catch a renamed route in CI instead of as a 404 in a reader's inbox. The file is marked `// requires-module: account`.

## Key elements
- **`rules`**: the parsed `contracts/frontend-links.yaml`, read from `process.cwd()`. It has `links` (a record of kind → template) and `staticPages` (a list of paths).
- **`vi.mock` stubs**: replace `src/app/guards/authentications.ts` (`tryRestoreAuth`, `enforceRouteAccess`) and `src/infrastructure/observability/store.ts` (`useObservabilityStore`), imported via the `@/` alias. Importing the router pulls these in at load time. The guards themselves are not under test.
- **`beforeAll`**: imports `@/app/router` once, with a 60s timeout, so the module-graph cost falls outside each test's budget.
- **`resolvesToAPage(template)`**: replaces `{id}`/`{token}`-style placeholders with `x` and drops the fragment and query. It then calls `router.resolve('/en/<path>')`, or `/en` if the path is empty. It returns true only if at least one record matched and none of the matched records has a path containing `catchAll`.
- **Tests**:
  - "every link template is a real page" checks each entry in `rules.links`.
  - "every static sitemap page is a real page" checks each entry in `rules.staticPages`.
  - Each test asserts the list is non-empty. Each failure reports the offending kind or page, because the assertion compares `[name, result]` against `[name, true]`.

## Relationships
The graph shows no neighbors. At runtime it depends on the real router at `@/app/router`, the YAML contract file, and the `yaml` package.

## Notes
- Only path resolution is tested. `router.resolve` doesn't run guards, so access rules are not checked.
- All paths are checked under the `/en` locale prefix only.
- A path that resolves only to a catch-all route counts as a failure.
- The guard stubs follow the same approach as another spec, `router-core.spec.ts`, which also pays for the router import in `beforeAll`.
