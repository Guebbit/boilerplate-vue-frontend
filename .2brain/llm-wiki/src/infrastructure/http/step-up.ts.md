---
source: src/infrastructure/http/step-up.ts
source_sha256: 2494b526f6eea69db6402bb2c6920416cfc2bb3ac718c35c689fcca06e3a3f8b
context_sha256: 3a489dd6e4e34f81a17895a62a6b34825a418b657a495c669cab5ae03dd6e9cc
generated_at: 2026-12-29T05:52:18.159732+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/step-up.ts

## Purpose
Implements the HTTP client's step-up flow. When the API answers 401 with `REAUTH_REQUIRED`, the request is parked, a single re-authentication prompt is shown, and the request is replayed once a fresh session exists. Every other failure goes to the session credential's `onUnauthorized`, or is rejected as is. This interceptor has to run before any refresh logic. A refresh would "fix" the 401 and then hit the same challenge again. If the asker or their page is gone, nothing is prompted or replayed. The user gets one toast and the rejection is marked `pageLeft`.

## Key elements
- **`onResponseRejectWithStepUp(error)`** (exported): the response-error interceptor.
  - It reads the problem body with `readProblemBody`, because `blob` and `text` requests deliver refusals unparsed. It then takes the first API error's `code` and `details`.
  - For a 401 with `ERROR_CODES.REAUTH_REQUIRED` on a request that has no `_steppedUp` flag, it checks whether the asker or page is gone. If so, it calls `refuseStep`.
  - Otherwise it stores the demanded methods, awaits `requestFreshSession()`, checks again for a departed asker or page, and replays the request through `instance.request` with `_steppedUp: true`.
  - A prompt closed without a fresh session ends in `refuseStep`.
  - Any other case returns `sessionCredential()?.onUnauthorized(error, body)`, falling back to `onResponseReject(error)`.
- **`requestFreshSession`**: a `singleFlight`-wrapped call to `useReauthPromptStore().requestStepUp(demandedMethods)`. Parked requests share one dialog.
- **`demandedMethods`** (module-level `let`): the methods the challenge asks the answer to prove. It is set just before the prompt opens, and only the call that starts the prompt reads it. Requests that join an open prompt share the first challenge's demand.
- **`methodsOf(details)`**: reads `details.methods` and keeps only the strings. It returns an empty array when there are none, meaning the challenge asks for recency alone.
- **`refuseStep(error, config)`**: handles a step-up that ends without a fresh session.
  - If the asker has left, or the page has not changed, it returns plain `onResponseReject(error)`.
  - Otherwise (asker still here, on another page) it adds a deduplicated `api-errors.page-left` toast via `useNotificationsStore`. It then rethrows the normalized rejection with `pageLeft: true`.

## Relationships
- **`client.ts`**: supplies `instance`, used to replay the request.
- **`envelope.ts`**: supplies `getFirstApiError` and `isObjectRecord` for reading the error body.
- **`interceptors.ts`**: supplies `hasAskerLeft`, `hasPageChanged` and `onResponseReject`, the normalized rejection.
- **`problem.ts`**: supplies `readProblemBody`.
- **`reauth-prompt.ts`**: supplies `useReauthPromptStore`, which opens the prompt.
- **`single-flight.ts`**: supplies `singleFlight`, which deduplicates the prompt.
- **`types.ts`**: supplies the `AxiosRequestConfigWithRetry`, `AxiosResponseErrorBody` and `AxiosResponseErrorData` types.
- **`install.ts`**: no import is visible here. As a graph neighbor it presumably registers this interceptor, but that is not shown in this file.
- It also imports `sessionCredential` from `@/infrastructure/session.ts`, `ERROR_CODES` from `@api/error-codes`, `translate` from `@/i18n`, and `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- `_steppedUp` is set on the replayed config, so a second `REAUTH_REQUIRED` on the replay is not stepped up again. It falls through to the credential's `onUnauthorized` or the normal rejection.
- The asker/page check runs twice: before parking and after the prompt resolves. This prevents one user proving a password for another's request.
- `refuseStep` never resolves (`Promise<never>`), so only a fresh session reaches the replay `.then`.
- The `pageLeft` rejection spreads the error envelope and adds a flag. The eslint `only-throw-error` rule is disabled there on purpose, because the API's error envelope is this client's rejection contract.
- The code comments say the `pageLeft` mark keeps the call site's error helpers quiet.
