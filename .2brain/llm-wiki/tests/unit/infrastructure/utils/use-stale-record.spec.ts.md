---
source: tests/unit/infrastructure/utils/use-stale-record.spec.ts
source_sha256: 43fb0e1fb7ee18316d3b8de1aa4995b1d6ea724b32a56e3d5e80ab72cdf3e707
context_sha256: 60e89e60e846750cf5595663650392ffbc337b0f4ee259b49ab2b358d76dfdf3
generated_at: 2026-12-14T12:27:18.203419+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-stale-record.spec.ts

## Purpose
Unit tests for the `useStaleRecord` composable (`src/infrastructure/utils/use-stale-record.ts`). The composable is what an edit form uses when a save is rejected with HTTP 412. It recognises the 412, shows a warning, and offers a reload that clears the warning and re-reads the record. Every other rejection is left to the caller.

## Key elements
- **`rejection(status)`**: builds a reject envelope by calling `aProblem(status, [{ code: 'STUB_ERROR', message: 'nope' }])`. It stands in for what `onResponseReject` produces.
- **`makeBlocking()`**: a stand-in blocking-error object with `warn` and `clear` as `vi.fn()` mocks. It records what the composable asks of it.
- **i18n mock**: `vi.mock('@/i18n')` replaces `translate` with `key => 't:' + key`, so tests can assert on translated copy.
- **Test cases** (`describe('useStaleRecord')`):
  - A 412 makes `handle()` return `true`, call `warn('t:generic.error-stale-record')`, and set `isStale.value` to `true`.
  - For 409, 422, 500 and 0, `handle()` returns `false`, `warn` is not called, and `isStale` stays `false`.
  - A non-envelope rejection (`new Error('boom')`, `undefined`) returns `false`.
  - `reloadLatest()` calls `blocking.clear` before the reload callback (checked via an `order` array). It resolves with the reload's result (`'fresh'`) and leaves `isStale` `false`.
  - `clear()` resets `isStale` to `false` without calling the reload callback.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build the rejection envelopes.
- Tests `useStaleRecord`, which takes a blocking-error handler (`warn`/`clear`) and an async reload function.

## Notes
- The tests never mount a component. They call the composable directly with plain mocks.
- The ordering test is the contract that the warning is cleared before the re-read starts.
