---
source: src/infrastructure/http/install.ts
source_sha256: 30e832ed6ed8c8bdccf54016e1a26237c643be3f40ad751e88cfe1ade318b340
context_sha256: 3e41c8950fe5011ed76c35c37f395668cb2f8ccad86d76f220febb0d32316078
generated_at: 2026-12-14T08:09:27.255230+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/install.ts

## Purpose
Registers the request and response interceptors on the shared axios instance. It lives apart from `index.ts` to avoid an import cycle: the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. `npm run check` refuses that cycle.

## Key elements
- `installHttpInterceptors(): void` is the only export. It attaches every handler to the shared `instance`, in this order:
  1. Request: `onRequest` / `onRequestReject` (auth).
  2. Request: `onEtagRequest`.
  3. Response (success only): `onEtagResponse`, skipped when `hasAskerLeft(response.config)` is true. In that case the response passes through unchanged.
  4. Response: `onDownloadResponse`, which turns a server-named blob (`Content-Disposition`) into a `File`.
  5. Response (rejection only): `onResponseRejectWithStepUp`.

## Relationships
- `client.ts` provides the shared axios `instance` that everything is registered on.
- `interceptors.ts` provides `onRequest`, `onRequestReject` and `hasAskerLeft`.
- `etag.ts` provides `onEtagRequest` and `onEtagResponse`.
- `download.ts` provides `onDownloadResponse`.
- `step-up.ts` provides `onResponseRejectWithStepUp`.

## Notes
- Call it once per process. A second call registers every handler again. The module doc says it is called once at boot, and that a spec using the real instance calls it in its own setup.
- Axios runs request interceptors last-registered first, and response interceptors in registration order. The ETag request handler is registered after auth, and the file says their relative order is not load-bearing.
- The step-up handler is registered last on purpose. A `REAUTH_REQUIRED` 401 must be caught before the refresh branch tries to fix it by renewing a cookie, which was never the problem. See `step-up.ts`.
- Success handlers observe responses without unwrapping them. Failures pass untouched to the step-up wrapper.
- The `hasAskerLeft` guard stops a response meant for a person who has left from handing its ETag to the person now present.
