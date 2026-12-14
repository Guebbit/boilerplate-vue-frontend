---
source: tests/unit/infrastructure/utils/use-stale-record.spec.ts
generated_at: 2026-12-14T09:11:51.321339+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-stale-record.spec.ts

## Purpose
Vitest unit spec for the `useStaleRecord` composable (`src/infrastructure/utils/use-stale-record.ts`, imported via the `@/infrastructure/utils/use-stale-record.ts` alias). It pins down how an edit form reacts to an HTTP 412 (stale record): recognise it, show a warning, and offer a reload. Any other rejection is left to the caller untouched.

## Key elements
- `rejection(status)`: builds a reject envelope via `aProblem(status, [{ code: 'STUB_ERROR', message: 'nope' }])`, mimicking what `onResponseReject` produces.
- `makeBlocking()`: a stand-in blocking-error object with `warn` and `clear` as `vi.fn()` mocks, which record what the composable asks of it.
- `vi.mock('@/i18n', ...)`: stubs `translate` to return `t:<key>`, so the tests can assert on translated copy.
- Test cases in `describe('useStaleRecord')`:
  - **412:** `handle()` returns `true`, calls `blocking.warn('t:generic.error-stale-record')`, and sets `isStale.value` to `true`.
  - **409, 422, 500, 0 (`it.each`):** `handle()` returns `false`, `warn` is not called, and `isStale` stays `false`.
  - **Non-envelope rejections** (`new Error('boom')`, `undefined`): `handle()` returns `false`.
  - **`reloadLatest()`:** calls `blocking.clear` first and then the reload function. It resolves with the reload's result (`'fresh'`) and leaves `isStale` `false`.
  - **`clear()`:** resets `isStale` to `false` without calling the reload function.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build problem/rejection envelopes for a given status and error list.
- Tests `useStaleRecord`, which takes `(blocking, reload)` and exposes `handle`, `isStale`, `reloadLatest` and `clear`.

## Notes
- The ordering guarantee for `reloadLatest()` (clear the warning, then reload) is verified by pushing `'clear'` and `'reload'` into a shared `order` array.
- The composable's `blocking` dependency is only a `{ warn, clear }` shape, so the tests use plain mocks rather than a real blocking-error implementation.
