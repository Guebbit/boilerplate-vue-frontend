---
source: tests/unit/ui/use-axios-upload-progress.spec.ts
source_sha256: df60770977db155a3104d8fe57ed8cd21c8879a2356eea7b5a78af06036fb5ff
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T09:30:09.135049+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-axios-upload-progress.spec.ts

## Purpose
Vitest unit tests for the `useAxiosUploadProgress` composable (`src/ui/composables/use-axios-upload-progress.ts`), which centralizes the Axios upload-progress wiring that several forms (avatar, product image, user image) previously repeated. The tests pin only the wrapper's own decisions, not the underlying toolkit's tracking logic: `trackUpload` tracks only when a file is attached, and a raw `AxiosProgressEvent` is converted into the progress value the bar shows.

## Key elements
- **`trackUpload` describe block**
  - With a `File`, the callback is called once with options containing an `onUploadProgress` function.
  - With `undefined`, the callback is called with no arguments and receives no options, the same as an untracked save.
- **`progress` describe block**
  - A `progress` fraction of 0.42 on the event yields `progress.value === 42`. The value is `0` immediately after tracking starts, before any event arrives.
  - An event with no `progress` field (chunked or compressed request) falls back to `0`.
  - After the tracked call settles, whether it resolves or rejects, `progress.value` is `undefined` (idle).
- Tests capture the `AxiosRequestConfig` passed to the callback and invoke `onUploadProgress` by hand to simulate events.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build partial `AxiosProgressEvent` objects as typed stubs.

## Notes
- The tests return promises rather than using `async`/`await`.
- The `expect.any(Function)` assertion carries an ESLint `no-unsafe-assignment` disable, because Vitest types that matcher as `any`.
