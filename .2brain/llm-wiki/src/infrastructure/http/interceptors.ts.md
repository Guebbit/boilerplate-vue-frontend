---
source: src/infrastructure/http/interceptors.ts
source_sha256: 1b64c4251e825d1076651db8478cfe676fd95d56463a96de0475950974b21468
context_sha256: 904264323c80f2ec2c8c0333a0394574b5107628e420430613ba59e1086f67f4
generated_at: 2026-12-29T05:51:41.663260+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/interceptors.ts

## Purpose
Defines the axios request and rejection interceptors for the HTTP layer. Outgoing requests get auth, language and analytics-consent headers. Every failure is normalized into one error-envelope shape (`AxiosResponseErrorData`). A write that got no answer is reported as "unanswered" instead of failed, and the data on screen is re-read. Token refresh is deliberately not handled here. It lives in the session credential's `onUnauthorized` (`src/infrastructure/session.ts`).

## Key elements
- **`onRequest`** – Request interceptor.
  - It calls `sessionCredential()?.authorize(headers)` and sets `Accept-Language` from `getCurrentLocale()`.
  - It calls `noteActivity()` on the session credential when a session exists and the request is not marked `Session-Passive: true`.
  - It stamps `_askedBy` (viewer id) and `_askedFrom` (page visit) using `??=`, so a replay keeps the original values.
  - It sets `Analytics-Consent`. A `denied` choice is sent as `false` always. A `granted` choice is sent as `true` only for guests, because a signed-in user's stored backend consent wins.
- **`onRequestReject`** – Re-rejects setup or transport errors unchanged.
- **`hasAskerLeft(config)`** – True when the request was stamped for a viewer who is no longer the current one. Such answers (401, step-up) must not trigger prompts, refresh, replay or sign-out.
- **`pageOf(path)`** – Strips the locale segment, so `/en/users/1` becomes `users/1`.
- **`currentPageVisit()` / `countPageChange()`** – A module-level counter of page moves. The router calls `countPageChange()`.
- **`hasPageChanged(config)`** – True when `_askedFrom` differs from the current visit count.
- **Internal helpers:**
  - `getFallbackMessage` – Translated `api-errors.*` text for 401, 403 and 5xx.
  - `getFallbackErrorCode` – Returns `UNAUTHORIZED`, `FORBIDDEN`, `INTERNAL_SERVER_ERROR` or `CLIENT_ERROR`.
  - `getTransportErrorCode` – Returns `TIMEOUT`, `CANCELED` or `NETWORK_ERROR`.
  - `withFieldLifted` – Copies `details.field` to a top-level `field` so `applyServerErrors` can place the error under the form field.
  - `mayHaveRun` – Decides whether a request without an answer may have changed something.
  - `unansweredWrite` – Calls `queryClient.invalidateQueries()` and returns the `api-errors.unanswered-write` copy.
  - `rejectionOf` – Builds the single rejection from the axios error and its body.
- The rest of the rejection interceptor is cut off in the provided content, so this page does not describe it.

## Relationships
- **`./url.ts`** – `toPathname` is used in `mayHaveRun` and `rejectionOf`.
- **`./problem.ts`** – `readProblemBody` and `syntheticProblem` are imported. `rejectionOf` is documented as taking the body as `readProblemBody` read it.
- **`./types.ts`** – Supplies `AxiosRequestConfigWithRetry` (the `_askedBy`, `_askedFrom` and `_noReread` fields), `AxiosRequestData`, `AxiosResponseErrorBody` and `AxiosResponseErrorData`.
- **`src/infrastructure/session.ts`** – `sessionCredential()` provides `authorize` and `noteActivity`. `useSessionStore()` provides `viewer` and `hasSession`.
- **Other infrastructure modules** – `analytics-consent`, `query-client`, `logger` and `@/i18n` (`translate`, `getCurrentLocale`).
- **`install.ts`, `step-up.ts` and the `step-up.spec.ts` test** – These are graph neighbors, but their interactions are not visible in the provided portion. `hasAskerLeft` and `hasPageChanged` are documented as guarding step-up challenges, so they are likely used there.

## Notes
- There is intentionally no response success interceptor. Unwrapping `response.data` here would make `instance.get()` misreport its return type. `orvalMutator` is the one sanctioned unwrap point.
- Fallback messages use the app's own `api-errors.*` dictionary so they work when the backend is unreachable.
- A write counts as possibly run only if all of these hold:
  - the method is not GET or HEAD
  - the request is not `Session-Passive`
  - `_noReread` is not set
  - the path does not end in `/search` or `/password/check`
  
  These exclusions prevent re-read loops.
- Correlation data from the response is added to the rejection: `x-request-id` as `requestId`, `traceparent`, plus the request's method and path.
