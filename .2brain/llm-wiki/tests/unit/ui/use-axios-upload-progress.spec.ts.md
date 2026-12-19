---
source: tests/unit/ui/use-axios-upload-progress.spec.ts
source_sha256: df60770977db155a3104d8fe57ed8cd21c8879a2356eea7b5a78af06036fb5ff
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-19T06:48:38.248713+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-axios-upload-progress.spec.ts

## Purpose
Vitest unit tests for the `useAxiosUploadProgress` composable (`src/ui/composables/use-axios-upload-progress.ts`), which centralizes Axios upload-progress wiring that several forms (avatar, product image, user image) previously repeated by hand. The tests don't cover the underlying toolkit's tracking logic. They pin the wrapper's two decisions: tracking only happens when a file is attached, and a raw `AxiosProgressEvent` is converted into the 0–1 fraction the toolkit expects.

## Key elements
- **`trackUpload` describe block**
  - With a file, the send callback is called once and receives options containing an `onUploadProgress` function.
  - With `undefined` instead of a file, the callback is called with no arguments and receives no options, the same as an untracked save.
- **`progress` describe block**
  - `progress.value` is `0` as soon as tracking starts, before any event arrives.
  - An event with a `progress` fraction of 0.42 makes `progress.value` 42. The test captures the options passed to the send callback and invokes `onUploadProgress` manually.
  - An event with no `progress` field (for example a chunked or compressed request) falls back to `0`.
  - After the tracked call settles, `progress.value` is `undefined`. The test covers a rejected call, and its title says "success or failure".

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build partial `AxiosProgressEvent` objects (a `progress` fraction only, or an empty object) without constructing a full event.

## Notes
- Each test returns its promise, so Vitest awaits it, instead of using `async`/`await`.
- The send callbacks are `vi.fn` mocks or inline functions that resolve or reject immediately. No real network requests are made.
- One `eslint-disable` comment covers `expect.any(Function)`, because Vitest types it as `any`.
