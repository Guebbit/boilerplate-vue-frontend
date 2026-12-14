---
source: tests/unit/infrastructure/http/http.spec.ts
generated_at: 2026-12-14T09:04:53.476551+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http.spec.ts

## Purpose
Vitest unit tests for `onResponseReject` in `src/infrastructure/http/interceptors.ts`, the axios response-rejection handler. They check how axios errors are normalized into problem-details-shaped rejections that the UI and error reporting consume.

## Key elements
- **Module mocks**
  - `@/infrastructure/session` is stubbed with no session and an undefined `sessionCredential`.
  - `pinia` is stubbed (`storeToRefs` passes the store through, `defineStore` returns `vi.fn()`). This is needed because importing the http module pulls in `step-up.ts` → `reauth-prompt.ts`, whose `defineStore` call runs at import time.
  - `@/i18n` keeps the real module and overrides only `getCurrentLocale` to return `'en'`.
- **`beforeAll`**: loads the real `en` locale so messages resolve against real translations.
- **`makeAxiosError(status, data, headers)`**: builds an axios-like rejection with `response`, `message` and `config.url`.
- **`describe('onResponseReject')`** covers these cases:
  - Problem details pass through unchanged, including `application/problem+json` bodies.
  - A validation item's `details.field` is lifted to a top-level `field`, and `path` is added.
  - `x-request-id` and `traceparent` headers become `requestId` and `traceparent`. They are omitted when absent and also captured on fallback errors.
  - `method` (uppercased) and `path` are carried on every rejection.
  - 401 and 403 with empty bodies are normalized to `UNAUTHORIZED` and `FORBIDDEN` problems with localized `detail`.
- **`describe('onResponseReject — fallback normalisation')`** covers responses that are not API problem details:
  - Any 5xx maps to a single safe localized `internal-server-error` message. The boundary is checked at exactly 500, and 499 keeps its own `statusText` detail.
  - The synthesized problem has exactly one error item, `{ code: 'CLIENT_ERROR', message: 'Error' }`, for a 404 with an empty body.
  - No response at all gives `status: 0` and `NETWORK_ERROR`.
  - `it.each` maps `ECONNABORTED` and `ETIMEDOUT` to `TIMEOUT`, and `ERR_CANCELED` to `CANCELED`.
  - `statusText` is preferred over the axios message.

## Relationships
- `tests/support/unit/fixtures.ts`: supplies `aProblem(status, errors)`, which builds problem-details payloads for the pass-through, enrichment and validation tests.
- `tests/support/stub.ts`: supplies `asStub<never>()`, which casts partial error objects to the handler's parameter type in the no-response tests.

## Notes
- `interceptors.ts` is imported dynamically inside each test, after the mocks are registered.
- Assertions on user-facing messages compare against `api-errors.*` in `@/locales/en.json`.
- `translate` is deliberately not mocked, so the assertions reflect what users actually see. A stubbed translator would make every language look the same.
- `status: 0` is the signal `isTransportFailure` (`src/infrastructure/utils/errors.ts`) uses to tell a transport failure from an answered request.
- 5xx detail is canonicalised so server internals are not shown in the UI.
