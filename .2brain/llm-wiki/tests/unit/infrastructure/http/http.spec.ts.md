---
source: tests/unit/infrastructure/http/http.spec.ts
source_sha256: 04825869d3cc645c61a7d6a9aa3703a2d075b1342b6fabc3a2692dc676499240
context_sha256: 48b846070baca1501c4597d1ea1fc598d6897a36c39ad490aeb573de2efb4507
generated_at: 2026-12-14T12:20:00.378099+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http.spec.ts

## Purpose
Vitest unit tests for `onResponseReject`, the axios response-rejection interceptor in `src/infrastructure/http/interceptors.ts`. They check how raw axios errors become normalized problem-details rejections. This covers API-supplied problem bodies and the fallback path for transport failures, gateway errors, and 4xx/5xx responses without a usable body.

## Key elements
- **Module mocks**
  - `@/infrastructure/session` is stubbed, with `hasSession` false and no credential.
  - `pinia` is stubbed (`storeToRefs` passthrough, `defineStore` returns `vi.fn()`). This is needed because importing the http module pulls in `step-up.ts` → `reauth-prompt.ts`, which calls `defineStore` at import time.
  - `@/i18n` keeps the real module and overrides only `getCurrentLocale` to return `'en'`. `translate` stays real on purpose, so the tests check the text a user would actually see.
- **`beforeAll`**: loads the `en` locale via `loadLocale`.
- **`makeAxiosError(status, data, headers)`**: builds an axios-style rejection with `response`, `message` and `config.url: '/test'`.
- **`describe('onResponseReject')`** covers:
  - Problem details pass through unchanged.
  - A validation item's `details.field` is lifted to a top-level `field`, and `path` is added.
  - `x-request-id` and `traceparent` headers become `requestId` and `traceparent`.
  - Request `method` (uppercased) and `path` are carried on every rejection.
  - `requestId` is captured on the fallback path.
  - 401 and 403 are normalized to `UNAUTHORIZED` and `FORBIDDEN` using the English locale's `api-errors` messages.
  - `requestId` and `traceparent` are omitted when the headers are absent.
  - An `application/problem+json` body is read like any other JSON.
- **`describe('onResponseReject — fallback normalisation')`** covers:
  - Any 5xx maps to the `internal-server-error` message. The exact-500 and 499 boundary tests pin the `>= 500` check.
  - The synthesized problem has exactly one error item, `CLIENT_ERROR`.
  - A missing response gives `status: 0` and `NETWORK_ERROR`.
  - An `it.each` maps axios codes `ECONNABORTED` and `ETIMEDOUT` to `TIMEOUT`, and `ERR_CANCELED` to `CANCELED`.
  - `statusText` is preferred over the axios message.
  - The file's visible content ends partway through this last test.

## Relationships
- `tests/support/unit/fixtures.ts`: supplies `aProblem(status, errors)`, which builds the problem-details payloads used as inputs and expected outputs.
- `tests/support/stub.ts`: supplies `asStub<never>()`, which casts partial error objects (no `response`) to the type `onResponseReject` expects.

## Notes
- Each test imports `interceptors.ts` dynamically inside the test body. This runs after the `vi.mock` calls and the locale load.
- The expected messages come from the English locale's `api-errors` entries rather than hard-coded strings, so the tests follow copy changes.
- `status: 0` marks transport failures. A comment points to `isTransportFailure` in `src/infrastructure/utils/errors.ts`, which uses it to tell these apart from answered requests.
- Tests cast with `as never` to bypass axios typings.
