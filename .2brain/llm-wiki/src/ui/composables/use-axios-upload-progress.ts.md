---
source: src/ui/composables/use-axios-upload-progress.ts
source_sha256: d95412806b8f0fe25b35d4293fc41fec67cf01783008419f305917582bb17129
context_sha256: ff63e961f1881669897fc1b34c9cbaa9cd4b2b4bab099d103a91fa002837f205
generated_at: 2026-12-14T11:26:28.935857+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-axios-upload-progress.ts

## Purpose
This file is the app's single Axios wiring for the upload-progress tracker from `@guebbit/vue-toolkit`. Every form that submits a picked file shares it. It exposes a reactive progress fraction and a helper that only tracks an upload when a file is attached. Call sites don't need to repeat `enabled: !!file`.

## Key elements
- **`AxiosUploadProgress`** (interface): the return shape.
  - `progress: Ref<number | undefined>` is a 0–1 fraction while a tracked call is in flight. Otherwise it holds the toolkit's idle value. It is meant to bind to `FormImageUpload`'s `progress` prop.
  - `trackUpload(file, send)` runs `send` with tracked request config, but only if `file` is present. It returns whatever `send` resolves with.
- **`useAxiosUploadProgress()`** (exported composable): calls the toolkit's `useUploadProgress<AxiosRequestConfig>` with an adapter that supplies an Axios `onUploadProgress` handler. It returns `{ progress, trackUpload }`.
  - `trackUpload` is a thin wrapper over the toolkit's `track(send, { enabled: !!file })`.

## Relationships
- Neighbor `src/infrastructure/http/index.ts` is the app's HTTP/Axios layer. The `send` callback passed to `trackUpload` receives an `AxiosRequestConfig` that the caller is expected to forward into its API call. This file imports only Axios *types*, so it has no runtime dependency on the HTTP module.
- It depends on `@guebbit/vue-toolkit` for the tracking logic.

## Notes
- `AxiosProgressEvent.progress` is absent when the total size is unknown (e.g. chunked or compressed requests). The handler reports `0` in that case, so the bar stays still instead of jumping.
- The `send` callback must pass the supplied `options` through to Axios. Otherwise no progress events are received.
- With no file, `enabled` is false, so no tracking is attached.
