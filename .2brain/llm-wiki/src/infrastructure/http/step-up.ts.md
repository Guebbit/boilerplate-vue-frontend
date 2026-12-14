---
source: src/infrastructure/http/step-up.ts
source_sha256: 4677fd08f0737bdddc46c64f4e947ee76d25eb3b21dc330ea17f619ceb03df38
context_sha256: 3a489dd6e4e34f81a17895a62a6b34825a418b657a495c669cab5ae03dd6e9cc
generated_at: 2026-12-14T08:10:53.637398+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/step-up.ts

## Purpose
Response error interceptor for the step-up flow. When the API answers a 401 with the `REAUTH_REQUIRED` error code, the request is parked, one re-authentication prompt is shown (single-flight), and the request is replayed once a fresh session exists. Every other 401 is delegated unchanged to the session credential's `onUnauthorized`.

## Key elements
- `onResponseRejectWithStepUp(error)` — the exported interceptor. It reads the problem body, extracts the first API error's `code` and `details`, and:
  - for a 401 `REAUTH_REQUIRED` that has not already been stepped up, it opens or joins the prompt and then replays the request via `instance.request` with `_steppedUp: true`;
  - otherwise it returns `sessionCredential()?.onUnauthorized(error, body) ?? onResponseReject(error)`.
- `requestFreshSession` — a `singleFlight`-wrapped call to `useReauthPromptStore().requestStepUp(demandedMethods)`. One dialog is shared by N parked requests.
- `demandedMethods` — module-level variable holding the proofs the challenge demands. It is set just before the prompt is requested, and only the call that actually starts the prompt reads it. Requests that join the prompt share the first request's demand.
- `methodsOf(details)` — safely reads `details.methods` and keeps only the strings. It returns an empty array when the challenge asks for recency alone.

## Relationships
- `client.ts` — supplies `instance`, the axios instance used to replay the parked request.
- `envelope.ts` — `getFirstApiError` and `isObjectRecord` parse the error body and `details`.
- `interceptors.ts` — supplies `onResponseReject`, the normalized rejection, and `hasAskerLeft`, which checks whether the requester is gone. The interceptor itself is presumably registered through `install.ts`, but that wiring is not visible here.
- `problem.ts` — `readProblemBody` reads the error body once, including for `blob` and `text` responses.
- `reauth-prompt.ts` — `useReauthPromptStore().requestStepUp` shows the dialog.
- `single-flight.ts` — `singleFlight` dedupes concurrent prompt requests.
- `types.ts` — `AxiosRequestConfigWithRetry` (carries the `_steppedUp` flag), `AxiosResponseErrorBody` and `AxiosResponseErrorData`.

## Notes
- Ordering matters. The interceptor must see the error code before the credential's `onUnauthorized` runs. That handler would refresh the session, which succeeds because the refresh cookie is valid. The request would then replay and get `REAUTH_REQUIRED` again, with nothing left to do about it.
- The replay is marked `_steppedUp`, so a second `REAUTH_REQUIRED` on the replayed request falls through to the credential or default rejection path instead of prompting again.
- `hasAskerLeft` is checked twice: before parking and after the prompt resolves. If the requester has left, the request is rejected via `onResponseReject` with no replay. The aim is that a different visitor never proves a password for the earlier request.
- If the prompt is closed without a fresh session, the request's own 401 is rejected through `onResponseReject`.
- If the replay fails for another reason, its own rejection is returned.
- With no credential registered, the rejection is returned as is.
