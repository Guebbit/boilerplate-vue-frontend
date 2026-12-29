---
source: src/ui/composables/use-axios-upload-progress.ts
source_sha256: bf2262a59fc0d92034ce7575fdb60057e6a1f7422ad3058bde60633959f20303
context_sha256: ff63e961f1881669897fc1b34c9cbaa9cd4b2b4bab099d103a91fa002837f205
generated_at: 2026-12-29T06:13:50.200531+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-axios-upload-progress.ts

## Purpose
Provides this app's single Axios wiring for `@guebbit/vue-toolkit`'s upload-progress tracker. Every form that submits a picked file shares it. It exposes a reactive progress fraction and a `trackUpload` helper that only enables tracking when a file is attached.

## Key elements
- **`useAxiosUploadProgress()`**: composable that calls the toolkit's `useUploadProgress<AxiosRequestConfig>`. It supplies a request config with a 120 s `timeout` and an `onUploadProgress` handler. It returns `{ progress, trackUpload }`.
- **`AxiosUploadProgress`** (interface): the return shape.
  - `progress: Ref<number | undefined>`: a 0–1 fraction while a tracked call is in flight, and the toolkit's idle value otherwise. It is meant to bind to `FormImageUpload`'s `progress` prop.
  - `trackUpload(file, send)`: runs `send` with the tracked request config. It calls the toolkit's `track(send, { enabled: !!file })`, so with no file nothing is tracked. It resolves with whatever `send` resolves with.
- **`UPLOAD_TIMEOUT_MS`** (private, `120_000`): the per-request timeout for uploads. The comment says it matches the API's own limit (`NODE_HTTP_REQUEST_TIMEOUT_MS`).

## Relationships
- Neighbor `src/infrastructure/http/index.ts` is the app's Axios client layer. This file doesn't import it. It only produces `AxiosRequestConfig` objects (timeout plus `onUploadProgress`) that callers forward into their API calls through the `send` callback.
- It depends on `@guebbit/vue-toolkit` (tracker), `axios` (types only), and `vue` (`Ref` type).

## Notes
- The 120 s timeout is set because the client's usual timeout is meant for JSON, and a phone photo wouldn't fit in it.
- When `event.progress` is undefined (total size unknown, e.g. chunked or compressed requests), progress reports `0`, so the bar stays still instead of jumping.
- Callers must pass the `options` that `send` receives into the actual Axios request. Otherwise the timeout and progress callback never apply.
