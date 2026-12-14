---
source: tests/unit/app/router/stale-deploy.spec.ts
source_sha256: 36aaac504801d00fe3552c2d9be787da9a89753bff0eb26d5ec6e2f4af70ae68
context_sha256: 6be23e3bfaa666b6f70ec9bb48c88b61ac392eecdf5754e49fcc87bba25ed34b
generated_at: 2026-12-14T08:59:15.997712+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/stale-deploy.spec.ts

## Purpose
Vitest unit tests for `@/app/router/stale-deploy`. They check that when a lazily-imported route chunk fails to load (404 after a newer deploy replaced the asset manifest), the app recovers with exactly one reload, to the navigation target that was actually being attempted, and never reloads a second time in the same session.

## Key elements
- `makeTarget()`: stub `PreloadErrorSource` that records the single listener passed to `addEventListener`. Its `fire()` method invokes that listener with a fake event that has a `preventDefault` mock.
- `makeStorage()`: in-memory stand-in for `sessionStorage`, backed by a `Map`. It implements only `getItem`, `setItem` and `removeItem`.
- `describe('recoverFromStaleDeploy')`: `beforeEach` creates fresh storage and a `navigate` mock. The tests cover:
  - Returns `false` and does not navigate if no preload error was seen.
  - After a preload error, returns `true` and calls `navigate` with the given target (`/en/products`).
  - After one recovery, a second preload error returns `false` and does not navigate, so there is no reload loop.
  - After `clearStaleDeployMark(storage)`, a later preload error can reload again (here to `/en/orders`).
  - If the retry mark is already set (`app:stale-deploy-reloaded` = `'1'`), a fired preload error is still consumed. After the mark is cleared, a later unrelated call (`/en/other`) returns `false`, so the flag does not leak.

## Relationships
- Imports `registerStaleDeployRecovery`, `recoverFromStaleDeploy`, `clearStaleDeployMark` and the `PreloadErrorSource` type from `@/app/router/stale-deploy`. That module is the code under test.
- `scripts/lighthouse/evaluate.ts` and `tests/cross-cutting/module-map.spec.ts` are graph neighbors. This file shows no direct interaction with either.

## Notes
- The tests inject storage and `navigate` into `recoverFromStaleDeploy(target, navigate, storage)`. They never touch the real `sessionStorage` or `window.location`.
- The test of the pre-set mark hardcodes the storage key `'app:stale-deploy-reloaded'`, so it is coupled to that key name.
- The header comment names the module `stale-deploy.ts`.
