---
source: src/infrastructure/http/interceptors.ts
source_sha256: 9c94cdaa1d1167ea6c29e7a27b16e60a0b09cf296a16ddf1f77d4b288c731245
context_sha256: d0f29420f97ab655cab3b477d3804f95dab39db294085db6641a0b78191ba36f
generated_at: 2026-12-14T09:57:45.412229+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/interceptors.ts

## Purpose
Axios request/response interceptors for the app's HTTP client. On the way out they attach auth, language and analytics-consent headers; on the way back they normalize every rejection into a single problem-details envelope. Token refresh is deliberately not handled here (see `onUnauthorized` on the session credential in `src/infrastructure/session.ts`).

## Key elements
- **`onRequest`**: Request interceptor. It does the following:
  - Stamps `config._askedBy` with the current viewer id (`??=`, so a replay keeps the original sender).
  - Calls `sessionCredential()?.authorize(headers)`.
  - Sets `Accept-Language` from `getCurrentLocale()`.
  - Calls `noteActivity()` when a session exists and the `Session-Passive` header isn't `'true'`.
  - Sets `Analytics-Consent` when analytics consent is enabled. `denied` sends `'false'` on every request. `granted` sends `'true'` only for guests (no session).
- **`onRequestReject`**: Re-rejects request-setup errors unchanged.
- **`hasAskerLeft(config)`**: Returns `true` when the request was stamped with a viewer id different from the current viewer. Requests sent with nobody signed in carry no stamp and are never treated as "left". It exists so late 401s and step-up challenges are not acted on for someone who is no longer present.
- **`rejectionOf(error, body)`** (internal): Builds the single rejection that call sites receive.
  - If the body has an `errors` field, it passes through with correlation data added: `requestId` (from `x-request-id`), `traceparent`, `method` and `path`. Each error item is passed through `withFieldLifted`.
  - If there is no `response` (offline, timeout, CORS, cancel), it builds a synthetic problem with `status: 0`, using `getTransportErrorCode`.
  - Otherwise it builds a synthetic problem from the status and a fallback message.
  - Every rejection is a plain problem object, not an `Error`.
- **`withFieldLifted`** (internal): Copies `details.field` to a top-level `field` on an error item so form error handling can place it under the right input. Items that already have `field` are left as they are.
- **`getFallbackMessage` / `getFallbackErrorCode` / `getTransportErrorCode`** (internal):
  - `getFallbackMessage` picks the `api-errors.*` translation for 401, 403 and 5xx.
  - `getFallbackErrorCode` maps a status to `UNAUTHORIZED`, `FORBIDDEN`, `INTERNAL_SERVER_ERROR` or `CLIENT_ERROR`.
  - `getTransportErrorCode` maps axios codes to `TIMEOUT`, `CANCELED` or `NETWORK_ERROR`.
- The response error normalizer is documented as reading the body first via `readProblemBody`. The rest of its implementation is beyond what is shown here.

## Relationships
- **`src/infrastructure/http/url.ts`**: `toPathname` derives the `path` field of the correlation data.
- **`src/infrastructure/http/problem.ts`**: `readProblemBody` reads the body (including text/blob responses), and `syntheticProblem` builds fallback problem objects.
- **`src/infrastructure/http/types.ts`**: Provides `AxiosRequestConfigWithRetry` (with `_askedBy`), `AxiosRequestData`, `AxiosResponseErrorBody` and `AxiosResponseErrorData`.
- **`src/infrastructure/http/install.ts`** and **`src/infrastructure/http/step-up.ts`**: Not referenced in the visible part of this file. The wiring and the use of `hasAskerLeft` for step-up are plausible given the doc comment, but this file doesn't show them.

## Notes
- There is deliberately no response success interceptor. Unwrapping to `response.data` here would make `instance.get()` misreport its type, and `orvalMutator` is the one sanctioned unwrap point.
- The fallback error copy lives under `api-errors.*` in the app's own dictionary so it works when the backend is unreachable.
- A guest's analytics "yes" is never sent when signed in. The backend's stored `analyticsConsent` takes precedence, and forwarding a stale guest choice could re-grant tracking the user had denied. A "no" is always sent because it can only stop capture.
- 5xx responses are logged only at `logger.debug` under the `http` scope (`VITE_APP_LOG_SCOPES=http`).
- Reject sites carry `eslint-disable prefer-promise-reject-errors` on purpose. The problem-details object is the client's rejection contract.
