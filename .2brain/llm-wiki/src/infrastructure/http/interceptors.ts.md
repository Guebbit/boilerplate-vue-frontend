---
source: src/infrastructure/http/interceptors.ts
source_sha256: 9c94cdaa1d1167ea6c29e7a27b16e60a0b09cf296a16ddf1f77d4b288c731245
context_sha256: d0f29420f97ab655cab3b477d3804f95dab39db294085db6641a0b78191ba36f
generated_at: 2026-12-14T08:09:47.405610+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/interceptors.ts

## Purpose
Defines the axios request and response-error interceptors for the app's HTTP client. Outbound requests get auth, language and analytics-consent headers. Every rejection on the way back is normalized into one problem-details envelope that call sites can rely on. It contains no token-refresh logic. That lives in the session credential's `onUnauthorized` in `src/infrastructure/session.ts`.

## Key elements
- **`onRequest(config)`**: request interceptor.
  - Stamps `config._askedBy` with the current viewer id, using `??=` so a replay keeps the original sender.
  - Calls `sessionCredential()?.authorize(config.headers)`. With no credential module there is no header.
  - Sets `Accept-Language` from `getCurrentLocale()`.
  - Calls `noteActivity()` when a session exists and the `Session-Passive` header is not `'true'`.
  - Adds the `Analytics-Consent` header when analytics consent is enabled. `'false'` is sent whenever the choice is `denied`. `'true'` is sent only for a guest with a `granted` choice.
- **`onRequestReject(error)`**: forwards setup/transport errors unchanged via `Promise.reject`.
- **`hasAskerLeft(config?)`**: exported. Returns `true` when the request was stamped with a viewer id that differs from the current `useSessionStore().viewer?.id`. A request sent with nobody signed in carries no stamp, so it is never "left". Used to decide whether a 401 or step-up answer still belongs to anyone present.
- **`rejectionOf(error, body)`**: internal. Builds the single rejection call sites receive.
  - A body that has an `errors` field passes through. Its items go through `withFieldLifted`, and correlation data is added.
  - No `response` produces a synthetic `status: 0` problem with code `TIMEOUT`, `CANCELED` or `NETWORK_ERROR`.
  - Any other status gets a synthetic problem built with `syntheticProblem`.
  - Correlation fields are `requestId` (`x-request-id`), `traceparent`, `method` and `path`.
- **`withFieldLifted(item)`**: copies `details.field` to a top-level `field` so form error handling can attach the error to the field. Items that already have `field`, or that name none, are untouched.
- **`getFallbackMessage` / `getFallbackErrorCode` / `getTransportErrorCode`**: internal helpers.
  - They map status or axios code to translated `api-errors.*` messages and to client-vocabulary codes (`UNAUTHORIZED`, `FORBIDDEN`, `INTERNAL_SERVER_ERROR`, `CLIENT_ERROR`, and the transport codes above).
- A response error normalizer follows these in the file. It reads the body with `readProblemBody` first and feeds `rejectionOf`. The prompt cuts off before its body, so its remaining behavior is not covered here.

## Relationships
- **`src/infrastructure/http/url.ts`**: `toPathname` derives the `path` correlation field from the request URL.
- **`src/infrastructure/http/problem.ts`**: `readProblemBody` and `syntheticProblem` read the response body and build the fallback problem shape.
- **`src/infrastructure/http/types.ts`**: supplies `AxiosRequestConfigWithRetry` (including `_askedBy`), `AxiosRequestData`, `AxiosResponseErrorBody` and `AxiosResponseErrorData`.
- **`src/infrastructure/http/install.ts`** and **`src/infrastructure/http/step-up.ts`**: no direct interaction is visible in the shown content. `hasAskerLeft` is described as guarding prompts, refreshes, replays and sign-outs on a 401 or step-up challenge, so it is plausibly consumed by those flows. The shown content does not confirm this.
- Outside the HTTP folder, it uses the session store and credential, the analytics-consent store, `@/i18n` (`translate`, `getCurrentLocale`) and the logger.

## Notes
- There is deliberately no response success interceptor. Unwrapping to `response.data` here would make `instance.get()` misreport its type. `orvalMutator` is the one sanctioned unwrap point.
- Guest-only `Analytics-Consent: true` is intentional. A signed-in user's stored backend consent wins, so forwarding a stale guest "yes" could re-grant tracking the user had denied. A "no" is always safe to send.
- The fallback messages come from the app's own dictionary (`api-errors.*`) so they work when the backend is unreachable.
- 5xx responses are logged only at `logger.debug` under the `http` scope (`VITE_APP_LOG_SCOPES=http`).
- Rejections are plain problem-details objects, not `Error` instances. This is the client's contract, and `prefer-promise-reject-errors` is disabled on those lines for that reason.
- `status: 0` marks transport failures. `isTransportFailure` in `src/infrastructure/utils/errors.ts` keys on it.
