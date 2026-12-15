---
source: src/infrastructure/http/step-up.ts
source_sha256: 4677fd08f0737bdddc46c64f4e947ee76d25eb3b21dc330ea17f619ceb03df38
context_sha256: 3a489dd6e4e34f81a17895a62a6b34825a418b657a495c669cab5ae03dd6e9cc
generated_at: 2026-12-14T09:58:51.690662+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/step-up.ts

## Purpose
Response error interceptor for the step-up flow. When a request fails with a 401 carrying the `REAUTH_REQUIRED` error code, it is parked, one re-authentication prompt (`ReauthDialog.vue`) is shown, and the request is replayed once a fresh session exists. Every other 401 is delegated unchanged to the session credential's `onUnauthorized`.

## Key elements
- **`onResponseRejectWithStepUp(error)`** (exported): the interceptor.
  - It first reads the problem body with `readProblemBody`. This matters for `blob`/`text` requests, whose error bodies arrive unparsed.
  - It extracts the first API error's `code` and `details` with `getFirstApiError`.
  - If the response is a 401 with `REAUTH_REQUIRED`, the request has not already been stepped up (`_steppedUp`), and a request config exists, it opens the prompt and replays the request with `_steppedUp: true` via `instance.request`.
  - Otherwise it returns `sessionCredential()?.onUnauthorized(error, body) ?? onResponseReject(error)`.
- **`requestFreshSession`**: a `singleFlight`-wrapped call to `useReauthPromptStore().requestStepUp(demandedMethods)`. It gives one dialog for N parked requests.
- **`demandedMethods`**: module-level variable holding the methods the challenge demands. It is set just before the prompt is requested, and only the call that actually starts the prompt reads it, so joining requests share the first challenge's demand.
- **`methodsOf(details)`**: safely extracts string entries from `details.methods`. It returns an empty array when the challenge asks for recency alone.

## Relationships
- `client.ts`: supplies `instance`, the axios instance used to replay the parked request.
- `envelope.ts`: supplies `getFirstApiError` and `isObjectRecord` for reading the error code and `details`.
- `interceptors.ts`: supplies `onResponseReject` (the normalized rejection) and `hasAskerLeft`. The latter is checked both before the prompt and after it resolves.
- `problem.ts`: `readProblemBody` normalizes the response body.
- `reauth-prompt.ts`: `useReauthPromptStore` drives the dialog.
- `single-flight.ts`: `singleFlight` collapses concurrent prompt requests.
- `types.ts`: provides `AxiosRequestConfigWithRetry` (with the `_steppedUp` flag) and the error body/data types.
- `install.ts` is a graph neighbor, but this file does not reference it. The wiring is presumably done there, though that is not visible here.

## Notes
- **Ordering matters.** The credential's `onUnauthorized` would "fix" a `REAUTH_REQUIRED` 401 by refreshing the session, and the refresh would succeed. The replay would then get `REAUTH_REQUIRED` again with nothing left to do. This interceptor must therefore inspect the error code before that branch runs.
- **No loops.** `_steppedUp` on the replay prevents a second step-up for the same request, so a replayed request that fails again falls through to the normal handling.
- **Asker left.** If `hasAskerLeft` is true before or after the prompt, the request is not replayed and the original error is rejected. This prevents a different user from proving a password for someone else's request.
- **Prompt closed without a fresh session.** The prompt's rejection is converted into `onResponseReject(error)`, i.e. the request's own 401.
- **No credential registered.** Non-step-up errors are returned via `onResponseReject` as they are.
- **Replay failures.** A replay that fails for another reason rejects with its own error.
