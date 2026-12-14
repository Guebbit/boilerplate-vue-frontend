---
source: tests/unit/infrastructure/utils/single-flight.spec.ts
generated_at: 2026-12-14T09:10:15.902345+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight`, a wrapper that drops a second call while the first call's promise is still unsettled (for example, a repeated button press). The tests pin down when the guard blocks calls and when it releases. The code under test is imported through the `@/` alias as `@/infrastructure/utils/single-flight.ts`.

## Key elements
- **`noop`**: placeholder initial value for the `finish` callback. The test replaces it once the action starts.
- **Test: drops overlapping calls**: starts a guarded call with a manually controlled promise, then makes a second call while the first is pending. The second call returns `undefined`, and the action runs only once. The arguments pass through, so the first call resolves to `'a'`.
- **Test: releases after settle, including failure**: the first call rejects with `boom`, and the next call still runs and resolves to `'ok'`.
- **Test: frees the guard when the action returns nothing**: the action returns `undefined` on the first call, so the guarded call also returns `undefined`. The following call runs normally and resolves to `'ran'`.

## Relationships
The file has no graph neighbors. It imports `singleFlight` through the `@/infrastructure/utils/single-flight.ts` alias, and `describe`, `expect`, `it` and `vi` from `vitest`.

## Notes
- The action may return a `Promise` or `undefined`, as the third test shows. A guarded call that was dropped, or whose action had nothing to run, returns `undefined`.
- Actions are mocked with `vi.fn`. The first test controls settlement manually through the captured `finish` callback.
