---
source: src/ui/composables/use-axios-upload-progress.ts
source_sha256: bf2262a59fc0d92034ce7575fdb60057e6a1f7422ad3058bde60633959f20303
context_sha256: ff63e961f1881669897fc1b34c9cbaa9cd4b2b4bab099d103a91fa002837f205
generated_at: 2026-12-29T05:12:24.604619+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-axios-upload-progress.ts

## Purpose
Provides this app's single Axios wiring for `@guebbit/vue-toolkit`'s upload-progress tracker. Any form that submits a picked file can use it to get a progress fraction for a bar and a long upload timeout, without repeating the setup.

## Key elements
- **`useAxiosUploadProgress()`**: the exported composable. It calls the toolkit's `useUploadProgress<AxiosRequestConfig>` with a factory that builds the Axios request config. That config sets `timeout` to `UPLOAD_TIMEOUT_MS` and sets `onUploadProgress`, which forwards `event.progress ?? 0` to the toolkit's progress callback. It returns `{ progress, trackUpload }`.
- **`AxiosUploadProgress`**: the interface returned by the composable.
  - `progress: Ref<number | undefined>` is a 0–1 fraction while a tracked call is in flight, and the toolkit's idle value otherwise. It is meant to bind to `FormImageUpload`'s `progress` prop.
  - `trackUpload(file, send)` runs `send(options)` through the toolkit's `track` with `enabled: !!file`. Tracking applies only when a file is present. `send` receives the Axios config to forward, and the call resolves with whatever `send` resolves with.
- **`UPLOAD_TIMEOUT_MS`**: a private constant of 120,000 ms. It matches the API's own request limit (`NODE_HTTP_REQUEST_TIMEOUT_MS`), because the client's usual timeout is sized for JSON and is too short for phone photos.

## Relationships
- Graph neighbor `src/infrastructure/http/index.ts` is the HTTP/Axios layer. This file does not import it. It only produces an `AxiosRequestConfig`, which the caller forwards to the HTTP client through the `send` callback. The config's `timeout` is meant to override the client's default JSON timeout.
- It wraps `useUploadProgress` from `@guebbit/vue-toolkit` and uses the `AxiosProgressEvent` and `AxiosRequestConfig` types from `axios`.

## Notes
- When `event.progress` is undefined, which happens when the total size is unknown (a chunked or compressed request), progress is reported as 0. The bar stays still instead of jumping.
- If no file is passed, `trackUpload` still calls `send`, but with tracking disabled. This means no progress bar for saves with nothing to upload.
- The 120 s timeout needs to stay in step with the server-side `NODE_HTTP_REQUEST_TIMEOUT_MS`.
