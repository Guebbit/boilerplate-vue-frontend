---
source: src/infrastructure/http/install.ts
source_sha256: 30e832ed6ed8c8bdccf54016e1a26237c643be3f40ad751e88cfe1ade318b340
context_sha256: 3e41c8950fe5011ed76c35c37f395668cb2f8ccad86d76f220febb0d32316078
generated_at: 2026-12-14T09:57:26.094938+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/install.ts

## Purpose
Registers the request and response interceptors on the shared axios instance. It lives apart from `index.ts` to avoid an import cycle: the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. `npm run check` refuses that cycle.

## Key elements
- `installHttpInterceptors()`: the only export. It attaches all interceptors to the shared `instance` in a fixed order:
  1. Request: `onRequest` with `onRequestReject`.
  2. Request: `onEtagRequest`.
  3. Response (success only): an inline handler that returns the response unchanged if `hasAskerLeft(response.config)` is true. Otherwise it passes the response through `onEtagResponse`.
  4. Response: `onDownloadResponse`. A blob the server named via `Content-Disposition` becomes a `File`, so call sites can save `file.name`.
  5. Response (rejection only): `onResponseRejectWithStepUp`.

## Relationships
- `client.ts`: supplies the shared axios `instance` that the handlers are registered on.
- `interceptors.ts`: supplies `onRequest`, `onRequestReject` and `hasAskerLeft`.
- `etag.ts`: supplies `onEtagRequest` and `onEtagResponse`.
- `download.ts`: supplies `onDownloadResponse`.
- `step-up.ts`: supplies `onResponseRejectWithStepUp`. It wraps the refresh handling so a `REAUTH_REQUIRED` 401 is caught before the refresh branch would renew a cookie that was never the problem.

## Notes
- The module doc says `src/main.ts` calls it once at boot, and a spec that uses the real instance calls it in its own setup.
- Call it once per process. A second call registers every handler again.
- Axios runs request interceptors last-registered first, and response interceptors in registration order. The ETag request handler is registered after auth, but the source says its order relative to auth doesn't matter. It only reads and adds a header.
- The `hasAskerLeft` check stops a response meant for a user who has left from handing its ETag to the current user.
- The inline success handler observes every success without unwrapping it. Rejections pass untouched to the step-up handler.
- `undefined` as the first argument to `use` skips the fulfilled handler, as in the step-up registration.
