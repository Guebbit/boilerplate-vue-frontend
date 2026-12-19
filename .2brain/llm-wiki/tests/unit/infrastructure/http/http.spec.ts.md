---
source: tests/unit/infrastructure/http/http.spec.ts
source_sha256: 04825869d3cc645c61a7d6a9aa3703a2d075b1342b6fabc3a2692dc676499240
context_sha256: 48b846070baca1501c4597d1ea1fc598d6897a36c39ad490aeb573de2efb4507
generated_at: 2026-12-19T04:41:11.647320+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http.spec.ts

## Purpose
Vitest unit tests for `onResponseReject`, the axios response-rejection interceptor in `src/infrastructure/http/interceptors.ts`. They check how failed HTTP responses are normalised into problem-details-shaped errors. That covers passthrough of API problem details, enrichment with request metadata, and fallback messages for transport, 4xx and 5xx failures.

## Key elements
- **Module mocks**
  - `@/infrastructure/session` is stubbed with `useSessionStore` (`hasSession.value` is `false`) and `sessionCredential` returning `undefined`.
  - `pinia` is stubbed with `storeToRefs` as an identity function and `defineStore` as a no-op. The HTTP module transitively imports `step-up.ts` and `reauth-prompt.ts`, and `reauth-prompt.ts` calls `defineStore` at import time.
  - `@/i18n` keeps the real module and overrides only `getCurrentLocale` to return `'en'`. `translate` stays real, so the tests check the messages a user would actually see.
- **`beforeAll`**: loads the `en` locale through `loadLocale('en')`.
- **`makeAxiosError(status, data, headers)`**: builds an axios-like rejection with `response`, `message` and `config.url` set to `/test`.
- **`describe('onResponseReject')`** covers:
  - Problem details pass through unchanged.
  - A validation item's `details.field` is lifted to a top-level `field`, and `path` is added.
  - The `x-request-id` and `traceparent` headers become `requestId` and `traceparent`. Both are omitted when the headers are absent.
  - `method` is upper-cased (`PATCH`) and `path` is carried on every rejection.
  - `requestId` is captured on a fallback 503.
  - 401 and 403 with empty bodies become `about:blank` errors with the `UNAUTHORIZED` or `FORBIDDEN` code. The messages come from the English locale file's `api-errors` section.
  - A body served as `application/problem+json` is read like any other JSON.
- **`describe('onResponseReject — fallback normalisation')`** covers:
  - Any 5xx maps to the `internal-server-error` message. Status 500 is the `>= 500` boundary, and 499 keeps its own `statusText` detail (`'Error'`).
  - Exactly one error item is produced, `{ code: 'CLIENT_ERROR', message: 'Error' }` for a 404.
  - No response gives `status: 0` and `NETWORK_ERROR`.
  - Axios codes `ECONNABORTED` and `ETIMEDOUT` map to `TIMEOUT`, and `ERR_CANCELED` maps to `CANCELED`, all with `status: 0`.
  - `statusText` is preferred over the axios message (a 418 "I'm a teapot" case). The visible content ends partway through this test.

## Relationships
- `tests/support/unit/fixtures.ts`: supplies `aProblem(status, errors)`, which builds problem-details payloads for the passthrough, enrichment and field-lifting tests.
- `tests/support/stub.ts`: supplies `asStub<never>()`, used to pass partial error objects (no response) to `onResponseReject` without type errors.

## Notes
- Each test imports `interceptors.ts` dynamically inside the test body. This happens after the `vi.mock` calls are registered.
- Most tests cast the fake error `as never` to get past axios typings.
- Expected messages are read from the English locale JSON rather than hardcoded. The 499 and `CLIENT_ERROR` cases do hardcode `'Error'`, which is the stubbed `statusText`.
- A comment ties `status: 0` to `isTransportFailure` in `src/infrastructure/utils/errors.ts`, which uses it to tell transport failures from answered requests.
