---
source: src/infrastructure/http/step-up.ts
source_sha256: 2494b526f6eea69db6402bb2c6920416cfc2bb3ac718c35c689fcca06e3a3f8b
context_sha256: 3a489dd6e4e34f81a17895a62a6b34825a418b657a495c669cab5ae03dd6e9cc
generated_at: 2026-12-29T05:07:48.283887+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/step-up.ts

## Purpose
Implements the HTTP client's step-up flow. When a 401 carries the `REAUTH_REQUIRED` code, the request is parked and a single re-authentication prompt is opened (shared by all parked requests). Once the visitor has a fresh session, the request is replayed. Every other failure goes to the session credential's `onUnauthorized`, or is rejected as is. It must run before the refresh logic, because a refresh would "fix" the 401 and then hit it again. If the asker or their page has gone, nothing is asked or replayed. The user gets one toast, and the rejection is marked `pageLeft`.

## Key elements
- **`onResponseRejectWithStepUp(error)`** (exported): the response error interceptor.
  - It reads the response body once with `readProblemBody`, because `blob` and `text` requests return even error bodies unparsed.
  - It takes `code` and `details` from `getFirstApiError(body)`.
  - A step-up applies only when all of these hold: status is 401, the code is `REAUTH_REQUIRED`, the request config exists, and `_steppedUp` is not set.
  - If the asker has left or the page has changed, it calls `refuseStep`.
  - Otherwise it stores the demanded methods, awaits `requestFreshSession()`, and re-checks asker and page after the prompt closes. It then replays the request with `instance.request({ ...originalRequest, _steppedUp: true })`.
  - For any other failure it returns `sessionCredential()?.onUnauthorized(error, body)`, falling back to `onResponseReject(error)`.
- **`requestFreshSession`**: a `singleFlight` wrapper around `useReauthPromptStore().requestStepUp(demandedMethods)`. It gives one dialog for N parked requests.
- **`demandedMethods`**: module-level state set just before the prompt is requested. Only the call that actually starts the prompt reads it, so joiners share the first challenge's demand.
- **`methodsOf(details)`**: extracts the string entries of `details.methods`. It returns `[]` when the challenge asks for recency alone.
- **`refuseStep(error, config)`**: handles a step-up that ends without a fresh session.
  - If the asker has left, or the page has not changed, it just returns `onResponseReject(error)`.
  - Otherwise (the asker is still here but on another page) it adds a translated `api-errors.page-left` toast, skipping it if the same message is already shown.
  - It then rejects with the normalized error plus `pageLeft: true`.
  - It never resolves.

## Relationships
- **`client.ts`**: supplies `instance`, which is used to replay the request.
- **`envelope.ts`**: supplies `getFirstApiError` and `isObjectRecord` for reading the error envelope and `details`.
- **`interceptors.ts`**: supplies `hasAskerLeft`, `hasPageChanged` and `onResponseReject`, the normalizing rejection used as the fallback.
- **`problem.ts`**: supplies `readProblemBody`.
- **`reauth-prompt.ts`**: supplies `useReauthPromptStore`, which opens the prompt.
- **`single-flight.ts`**: supplies `singleFlight`.
- **`types.ts`**: supplies the config and error types, including the `_steppedUp` retry flag.
- **`install.ts`**: not imported here. As a graph neighbor, it presumably registers this interceptor, but that is not visible in this file.
- Outside the neighbor list, it also uses `sessionCredential` (`@/infrastructure/session.ts`), `ERROR_CODES` (`@api/error-codes`), `translate` (`@/i18n`) and `useNotificationsStore` (`@guebbit/vue-toolkit`).

## Notes
- The `_steppedUp` flag limits each request to one step-up replay.
- `refuseStep` returns `Promise<never>`. In the chain, only a successful fresh session reaches the `.then` that replays.
- The `pageLeft` mark is meant to keep the call site's error helpers quiet, since the toast has already been shown.
- The module-level `demandedMethods` relies on being set immediately before `requestFreshSession()` is called.
