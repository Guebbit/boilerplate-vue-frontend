---
source: src/infrastructure/http/install.ts
source_sha256: 91a866374afeca242a8a4f0b98cdf8891e87db797aeb44faca1e251ca1e95d0d
context_sha256: 3e41c8950fe5011ed76c35c37f395668cb2f8ccad86d76f220febb0d32316078
generated_at: 2026-12-19T04:31:17.842780+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/install.ts

## Purpose
Registers the request and response interceptors on the shared axios `instance`. It lives apart from `index.ts` to avoid a dependency cycle: the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. `npm run check:architecture` rejects that cycle. `src/main.ts` calls it once at boot, and a spec that uses the real instance calls it in its own setup.

## Key elements
- `installHttpInterceptors(): void` is the only export. It wires the handlers below onto `instance`, in this order:
  1. Request: `onRequest` with `onRequestReject` (from `interceptors.ts`).
  2. Request: `onEtagRequest`.
  3. Response: an inline success handler that returns the response unchanged if `hasAskerLeft(response.config)` is true. Otherwise it passes the response to `onEtagResponse`.
  4. Response: `onDownloadResponse`. It turns a blob the server named via `Content-Disposition` into a `File`, so call sites can save `file.name`.
  5. Response, rejection only: `onResponseRejectWithStepUp`.

## Relationships
- `client.ts` provides the shared axios `instance` that all interceptors attach to.
- `interceptors.ts` provides `onRequest`, `onRequestReject` and `hasAskerLeft`.
- `etag.ts` provides `onEtagRequest` and `onEtagResponse`.
- `download.ts` provides `onDownloadResponse`.
- `step-up.ts` provides `onResponseRejectWithStepUp`. It wraps the refresh logic so that a `REAUTH_REQUIRED` 401 is caught before the refresh branch tries to fix it by renewing a cookie.

## Notes
- Call it once per process. A second call registers every handler again.
- axios runs request interceptors last-registered first and response interceptors in registration order. The ETag request handler is registered after auth, but the source says their relative order doesn't matter. It only reads and adds a header.
- The `hasAskerLeft` check stops an answer meant for a user who has left from handing its ETag to the current user.
- The response success handlers observe the response without unwrapping it. Failures pass through untouched to the step-up handler.
