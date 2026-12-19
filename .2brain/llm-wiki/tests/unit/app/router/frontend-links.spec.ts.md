---
source: tests/unit/app/router/frontend-links.spec.ts
generated_at: 2026-12-19T06:34:24.619427+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/frontend-links.spec.ts

## Purpose
A Vitest contract test that checks every frontend path the backend links to (from mail and from its sitemap) against the real router. The paths come from `contracts/frontend-links.yaml`, which `sync:frontend` hands over. If a route is renamed, the test fails here instead of showing up as a 404 in a reader's inbox. The file is marked `// requires-module: account, users`.

## Key elements
- **`rules`**: the parsed `contracts/frontend-links.yaml`, read from `process.cwd()/contracts` with `yaml`. It has three parts: `links` (kind → template), `staffPages` (kind → template) and `staticPages` (a list of paths).
- **`vi.mock` stubs**: two stubs replace modules the router imports at load time.
  - `src/app/guards/authentications.ts` (imported as `@/app/guards/authentications.ts`) exports `tryRestoreAuth` and `enforceRouteAccess`.
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`) exports `useObservabilityStore`, whose `captureException` is a mock.
  - Guards are not under test, because `resolve` never runs them.
- **`beforeAll`**: dynamically imports `@/app/router` once, with a 60 s timeout, so the module graph load stays outside each test's budget.
- **`resolvesToAPage(template)`**: replaces `{id}` and `{token}` placeholders with `x` and drops everything after the first `#` or `?`. It then calls `router.resolve('/en/<path>')`, or `/en` if the path is empty. It returns true only if at least one record matched and no matched record's path contains `catchAll`.
- **Three tests** in `describe('backend links resolve on the router')`. Each asserts its list is non-empty, then checks every entry resolves:
  - every `links` template;
  - every `staffPages` template (the staff screens a notice mail links to);
  - every `staticPages` sitemap path.

## Relationships
- It imports `@/app/router` and exercises its `resolve` against the real route table.
- It stubs the guards module and the observability store listed above.

## Notes
- Every path is resolved under the `/en` locale prefix.
- Assertions compare `[name, boolean]` to `[name, true]`, so a failure names the offending kind or page.
- Only path existence is checked. Fragments, queries, guards and access rules are not.
- The test relies on the router's catch-all record having `catchAll` in its path.
- Its comments say the stubbing and warm-up approach follows the one used in `router-core.spec.ts`.
