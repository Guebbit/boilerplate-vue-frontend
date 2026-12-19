---
source: tests/unit/infrastructure/utils/use-stale-record.spec.ts
source_sha256: 43fb0e1fb7ee18316d3b8de1aa4995b1d6ea724b32a56e3d5e80ab72cdf3e707
context_sha256: 60e89e60e846750cf5595663650392ffbc337b0f4ee259b49ab2b358d76dfdf3
generated_at: 2026-12-19T04:44:30.868171+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-stale-record.spec.ts

## Purpose
Unit tests for the `useStaleRecord` composable (`src/infrastructure/utils/use-stale-record.ts`). The composable is what an edit form uses to handle an HTTP 412 (stale record). It recognises the 412, shows a warning, and offers a reload that clears the warning and re-reads the record. Any other rejection is left to the caller untouched.

## Key elements
- **`rejection(status)`**: builds a reject envelope for a status using `aProblem(status, [{ code: 'STUB_ERROR', message: 'nope' }])`. It mirrors what `onResponseReject` produces.
- **`makeBlocking()`**: a stand-in for the blocking-error object, with `warn` and `clear` as `vi.fn()` mocks that record calls.
- **`vi.mock('@/i18n', ...)`**: replaces `translate` with `key => 't:' + key`, so the tests can assert on translation keys.
- **Test cases** (`describe('useStaleRecord')`):
  - A 412 returns `handle(...) === true`. It calls `blocking.warn('t:generic.error-stale-record')` and sets `isStale.value` to `true`.
  - Statuses 409, 422, 500 and 0 (via `it.each`) return `false`. They don't call `warn` and leave `isStale` `false`.
  - A non-envelope rejection (`new Error('boom')` or `undefined`) returns `false`.
  - `reloadLatest()` calls `blocking.clear` first and then the reload function. It resolves with the reload's result (`'fresh'`) and `isStale` ends `false`. Call order is checked via a shared `order` array.
  - `clear()` resets `isStale` to `false` without calling the reload function.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build the problem/reject envelopes used as input to `handle`.
- Tests `useStaleRecord`, which is called as `useStaleRecord(blocking, reloadFn)` and returns `handle`, `isStale`, `reloadLatest` and `clear`.

## Notes
- Translation is mocked, so assertions check the prefixed key (`t:generic.error-stale-record`), not real copy.
- The ordering test (clear before reload) is the one that guards the reload behaviour. Don't weaken it to a simple "both called" check.
