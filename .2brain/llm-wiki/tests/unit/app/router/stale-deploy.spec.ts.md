---
source: tests/unit/app/router/stale-deploy.spec.ts
source_sha256: 36aaac504801d00fe3552c2d9be787da9a89753bff0eb26d5ec6e2f4af70ae68
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-14T12:13:47.013303+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/stale-deploy.spec.ts

## Purpose
Vitest unit tests for `@/app/router/stale-deploy`. They check that a tab whose lazily-imported route chunk fails to load after a newer deploy recovers with exactly one reload. The reload goes to the target the navigation was heading for, and it doesn't happen a second time in the same session.

## Key elements
- `makeTarget()` is a stub `PreloadErrorSource`. It keeps the single listener passed to `addEventListener`. Its `fire()` method calls that listener with a fake event that has a `preventDefault` mock.
- `makeStorage()` is an in-memory stand-in for `sessionStorage`. It implements only `getItem`, `setItem` and `removeItem`, backed by a `Map`.
- `describe('recoverFromStaleDeploy')` creates a fresh `storage` and a `navigate` mock in `beforeEach`. Its tests cover these cases:
  - **No preload error:** returns `false` and doesn't navigate.
  - **After a preload error:** returns `true` and navigates to the given path (`/en/products`).
  - **Second failure:** returns `false` and doesn't navigate again, so a broken deploy can't cause a reload loop.
  - **After `clearStaleDeployMark(storage)`:** a later failure can reload again, to `/en/orders`.
  - **Retry already spent:** the preload-error flag is still consumed. Once the mark is cleared, a later unrelated call (`/en/other`) returns `false`, so the flag can't leak into it.

## Relationships
- It imports `registerStaleDeployRecovery`, `recoverFromStaleDeploy`, `clearStaleDeployMark` and the `PreloadErrorSource` type from `@/app/router/stale-deploy`. That module is the code under test.
- The file content shows no direct interaction with `scripts/lighthouse/evaluate.ts` or `tests/cross-cutting/module-map.spec.ts`. Those two files are graph neighbors only.

## Notes
- The tests use the `'app:stale-deploy-reloaded'` key in `sessionStorage` as the "already reloaded" mark. The last test sets it to `'1'` directly.
- `recoverFromStaleDeploy(target, navigate, storage)` takes the navigate function and storage as parameters, so the tests need no browser globals.
- The last test only works if the flag is consumed on the earlier call. It clears the mark before the second call, so a flag left over from the first call is the only thing that could make the second call reload.
