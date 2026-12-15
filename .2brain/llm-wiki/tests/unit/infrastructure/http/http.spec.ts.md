---
source: tests/unit/infrastructure/http/http.spec.ts
generated_at: 2026-12-15T05:32:48.552363+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http.spec.ts

## Purpose
Vitest unit tests for `onResponseReject`, the axios response-rejection interceptor in `src/infrastructure/http/interceptors.ts`. They check how rejected requests become normalized problem-details errors, and what message a user sees when the API supplied none.

## Key elements
- **Module mocks**
  - `@/infrastructure/session` is stubbed so `useSessionStore` returns `hasSession: { value: false }` and `sessionCredential` returns `undefined`.
  - `pinia` is stubbed (`storeToRefs` passes the store through, `defineStore` returns `vi.fn()`). This is needed because importing the http module pulls in `step-up.ts` → `reauth-prompt.ts`, which calls `defineStore` at import time.
  - `@/i18n` keeps the real module, including the real `translate`, and overrides only `getCurrentLocale` to return `'en'`.
- **`beforeAll`**: loads the `en` locale through `loadLocale`.
- **`makeAxiosError(status, data, headers)`**: builds an axios-like rejection with `response`, `message` and `config.url` set to `/test`.
- **`describe('onResponseReject')`** covers these cases:
  - Problem details pass through unchanged.
  - A validation item's `details.field` is lifted to a top-level `field`, and `path` is added.
  - `x-request-id` and `traceparent` headers become `requestId` and `traceparent`. Both are omitted when the headers are absent.
  - `method` (uppercased) and `path` are carried on every rejection.
  - `requestId` is captured on the fallback path (503).
  - 401 and 403 normalize to `about:blank` errors with `UNAUTHORIZED` and `FORBIDDEN` codes. Their messages come from `enMessages['api-errors']`.
  - An `application/problem+json` body is read like any other JSON.
- **`describe('onResponseReject — fallback normalisation')`** covers errors that are not API problem details:
  - Any 5xx becomes the canonical `internal-server-error` message. Exactly 500 is included, and 499 is not canonicalised (its detail stays `'Error'`).
  - The synthesized problem has exactly one error item (`CLIENT_ERROR` for a 404).
  - With no response, the result has `status: 0` and code `NETWORK_ERROR`.
  - `it.each` maps axios codes `ECONNABORTED` and `ETIMEDOUT` to `TIMEOUT`, and `ERR_CANCELED` to `CANCELED`.
  - `statusText` is preferred over the axios `message`.

## Relationships
- `tests/support/unit/fixtures.ts`: supplies `aProblem(status, errors)`, which builds problem-details payloads for the pass-through, enrichment and validation tests.
- `tests/support/stub.ts`: supplies `asStub<never>()`, which lets partial error objects (no `response`) be passed to `onResponseReject` without type errors.

## Notes
- Each test imports the interceptors with a dynamic `import()` after the `vi.mock` setup, and most return the promise chain instead of using `async`.
- Expected messages are read from the `en` locale file (`@/locales/en.json`).
- `translate` is deliberately not mocked. The comments say a stubbed translator would make every language look the same.
- The comments tie `status: 0` to `isTransportFailure` in `src/infrastructure/utils/errors.ts`, which uses it to tell transport failures from answered requests.
- The `requestId` and `traceparent` omission test checks the result with `not.toHaveProperty`, not by equality.
