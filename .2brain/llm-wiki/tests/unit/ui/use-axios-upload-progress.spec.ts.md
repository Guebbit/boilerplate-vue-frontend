---
source: tests/unit/ui/use-axios-upload-progress.spec.ts
generated_at: 2026-12-14T12:46:30.983063+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-axios-upload-progress.spec.ts

## Purpose
Vitest unit tests for the `useAxiosUploadProgress` composable (`src/ui/composables/use-axios-upload-progress.ts`, imported as `@/ui/composables/use-axios-upload-progress.ts`). The composable replaces Axios upload-progress wiring that six forms (avatar, product image, user image) previously repeated by hand. The tests don't cover the underlying toolkit's tracking logic. They pin the wrapper's two decisions: tracking only happens when a file is attached, and a raw `AxiosProgressEvent` is converted to the 0–1 fraction the toolkit expects.

## Key elements
- **`trackUpload` describe block**
  - With a file attached, `send` is called once. It receives options that include an `onUploadProgress` function.
  - With `undefined` instead of a file, `send` is called with no arguments and resolves `undefined`. This matches an untracked save.
- **`progress` describe block**
  - `progress.value` is `0` as soon as tracking starts, before any event arrives.
  - An event whose `progress` is a fraction of 0.42 makes `progress.value` equal `42`.
  - An event with no `progress` field (for example a chunked or compressed request) falls back to `0`.
  - After the tracked call settles, `progress.value` is `undefined`. This holds when the call rejects as well as when it succeeds.
- Each test captures the `AxiosRequestConfig` handed to the `send` callback, then calls `onUploadProgress` directly to simulate progress events.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build partial `AxiosProgressEvent` objects (one with only a `progress` field, one empty) without constructing full events.

## Notes
- Tests return promises rather than using `async`/`await`.
- An `eslint-disable` comment covers the `no-unsafe-assignment` rule for `expect.any(Function)`, because Vitest types that matcher as `any`.
- The `progress` ref is checked as a 0–100 percentage (a 0.42 fraction gives 42), even though the toolkit takes a 0–1 fraction. The test title "reports a 0–1 … fraction straight through to the bar" refers to the input.
