---
source: tests/unit/infrastructure/utils/use-stale-record.spec.ts
generated_at: 2026-12-15T05:37:23.916693+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-stale-record.spec.ts

## Purpose
Vitest unit spec for the `useStaleRecord` composable (`src/infrastructure/utils/use-stale-record.ts`, imported as `@/infrastructure/utils/use-stale-record.ts`). It covers how an edit form handles an HTTP 412 (stale record). The composable recognises the 412, shows a warning, and offers a reload that clears the warning and re-reads the record. It leaves any other rejection to the caller.

## Key elements
- **`rejection(status)`**: builds a reject envelope through `aProblem(status, [{ code: 'STUB_ERROR', message: 'nope' }])`. The comment says this mirrors what `onResponseReject` builds.
- **`makeBlocking()`**: a stand-in for the blocking-error object, with `warn` and `clear` as `vi.fn()` mocks.
- **`vi.mock('@/i18n')`**: stubs `translate` so it returns `t:<key>`.
- **Test cases** (`describe('useStaleRecord')`):
  - A 412 makes `handle` return `true`. It calls `blocking.warn('t:generic.error-stale-record')` and sets `isStale.value` to `true`.
  - 409, 422, 500 and 0 (`it.each`) make `handle` return `false`. They don't call `warn` and leave `isStale` `false`.
  - Non-envelope inputs (`new Error('boom')`, `undefined`) make `handle` return `false`.
  - `reloadLatest()` calls `blocking.clear` before the reload callback. It resolves to the reload's result (`'fresh'`) and leaves `isStale` `false`.
  - `clear()` resets `isStale` to `false` without calling the reload callback.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build the rejection envelopes.
- The composable's signature, as used here, is `useStaleRecord(blocking, reload)`. It returns `handle`, `isStale`, `reloadLatest` and `clear`.

## Notes
- The reload ordering (clear, then re-read) is asserted by recording call order in a shared `order` array.
- `translate` is mocked, so the tests check the translation key (`generic.error-stale-record`) and not the real copy.
