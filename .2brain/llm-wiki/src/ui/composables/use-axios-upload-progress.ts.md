---
source: src/ui/composables/use-axios-upload-progress.ts
source_sha256: d95412806b8f0fe25b35d4293fc41fec67cf01783008419f305917582bb17129
context_sha256: ff63e961f1881669897fc1b34c9cbaa9cd4b2b4bab099d103a91fa002837f205
generated_at: 2026-12-14T08:29:21.276073+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-axios-upload-progress.ts

## Purpose
This is the app's single Axios wiring for the upload-progress tracker in `@guebbit/vue-toolkit`. Every form that submits a picked file shares it. It exposes a 0–1 `progress` ref and a `trackUpload` helper, so call sites don't hand-write `enabled: !!file` against the toolkit's `track`.

## Key elements
- **`AxiosUploadProgress`** (interface): the composable's return shape.
  - `progress: Ref<number | undefined>` is a 0–1 fraction while a tracked call is in flight, and the toolkit's idle value otherwise. It is meant to be bound to `FormImageUpload`'s `progress` prop.
  - `trackUpload<T>(file, send)` runs `send` with progress tracking attached, but only when `file` is present. `send` receives an `AxiosRequestConfig` to forward to the API call. It returns whatever `send` resolves with.
- **`useAxiosUploadProgress()`** (exported composable): calls the toolkit's `useUploadProgress<AxiosRequestConfig>` with an adapter that returns `{ onUploadProgress }`. The handler reports `event.progress ?? 0` from each `AxiosProgressEvent`. It then wraps the toolkit's `track` as `trackUpload`, passing `{ enabled: !!file }`.

## Relationships
- Depends on `@guebbit/vue-toolkit` (`useUploadProgress`), plus the `Ref` type from `vue` and the `AxiosProgressEvent` and `AxiosRequestConfig` types from `axios`.
- The graph neighbor `src/infrastructure/http/index.ts` is the HTTP layer. This file does not import it. The `AxiosRequestConfig` passed to `send` is meant to be forwarded to the app's Axios client calls.

## Notes
- When `event.progress` is absent (unknown total size, e.g. chunked or compressed requests), progress is reported as `0`. The bar stays still instead of jumping.
- When no file is picked, tracking is disabled and `send` is still called. Per the doc comment, a save with nothing to upload has no bar to show.
