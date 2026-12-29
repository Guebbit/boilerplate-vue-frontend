---
source: src/infrastructure/http/interceptors.ts
source_sha256: 79fe15a1cbd8bda04f6948c91176c6b724c08ce97431de2f817b360040a185e7
context_sha256: 904264323c80f2ec2c8c0333a0394574b5107628e420430613ba59e1086f67f4
generated_at: 2026-12-29T05:07:14.357867+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/interceptors.ts

## Purpose
Request and response axios interceptors for the app's HTTP client. Outgoing requests get auth, language, and analytics-consent headers. Every rejection on the way back is normalized to one problem-details envelope shape. A write that got no answer is reported as "unknown" rather than failed, and what is on screen is re-read. It has no token-refresh logic. That lives in the session credential's `onUnauthorized` in `src/infrastructure/session.ts`.

## Key elements
- **`onRequest`**: request interceptor.
  - Stamps `_askedBy` (the current viewer id) and `_askedFrom` (the page-visit counter) using `??=`, so replays keep the original values.
  - Calls `sessionCredential()?.authorize(headers)` and sets `Accept-Language` from `getCurrentLocale()`.
  - Calls `noteActivity()` when a session exists and the request is not marked `Session-Passive: true`.
  - Sets `Analytics-Consent`. A `denied` choice sends `'false'` on every request. A `granted` choice sends `'true'` only for guests, because a signed-in caller's backend-stored consent wins.
- **`onRequestReject`**: passes pre-send errors through as `Promise.reject(error)`.
- **`hasAskerLeft(config)`**: true when the request was stamped for a viewer who is no longer the current one. Requests sent with nobody signed in carry no stamp and are never "left".
- **`pageOf(path)`**: strips the locale segment, so `/en/users/1` becomes `users/1`.
- **`countPageChange()`**: increments the module-level `pageVisit` counter. The router calls it.
- **`hasPageChanged(config)`**: true when `_askedFrom` differs from the current `pageVisit`.
- **Private helpers**:
  - `getFallbackMessage`: translated `api-errors.*` text for 401, 403 and 5xx, otherwise the given fallback.
  - `getFallbackErrorCode`: `UNAUTHORIZED`, `FORBIDDEN`, `INTERNAL_SERVER_ERROR` or `CLIENT_ERROR`.
  - `getTransportErrorCode`: `TIMEOUT`, `CANCELED` or `NETWORK_ERROR`.
  - `withFieldLifted`: copies `details.field` to a top-level `field` on an error item, so form error handling can find it.
  - `mayHaveRun`: true for non-GET/HEAD, non-passive requests, excluding paths ending in `/search` or `/password/check`.
  - `unansweredWrite`: invalidates all TanStack queries and returns the `api-errors.unanswered-write` message.
  - `rejectionOf(error, body)`: builds the single rejection.
    - A body that already has `errors` passes through.
    - It is enriched with `requestId` (`x-request-id`), `traceparent`, `method` and `path`, and each item's field is lifted.
    - Anything else is mapped onto the same shape.

## Relationships
- **`./url.ts`**: `toPathname` normalizes URLs for the `mayHaveRun` regex and for the `path` in the correlation data.
- **`./problem.ts`**: `readProblemBody` and `syntheticProblem` are imported. `rejectionOf` documents `readProblemBody` as the source of its `body` argument.
- **`./types.ts`**: supplies `AxiosRequestConfigWithRetry`, `AxiosRequestData`, `AxiosResponseErrorBody` and `AxiosResponseErrorData`.
- **`./install.ts`** and **`./step-up.ts`**: they are graph neighbors, but the visible part of this file shows no direct interaction. The `hasAskerLeft` and `hasPageChanged` docs mention step-up challenges and 401 handling, which suggests they are consumed there. `tests/unit/infrastructure/http/step-up.spec.ts` covers `step-up.ts`.
- **Outside `http/`**:
  - `@/infrastructure/session.ts`: session store and credential.
  - `analytics-consent.ts`: consent choice.
  - `query-client.ts`: query invalidation.
  - `@/i18n`: translation and locale.
  - `logger`: imported.

## Notes
- There is deliberately no response success interceptor. Unwrapping to `response.data` here would make `instance.get()` misreport its return type, so `orvalMutator` is the one place that unwraps.
- `pageVisit` counts page changes, not addresses. A language change alone is not a page change, and a refused Back does not count.
- `Session-Passive` requests are excluded from activity tracking and from the "unanswered write" re-read, which avoids loops.
- Fallback i18n keys sit in the app's own dictionary so they work when the backend is unreachable.
