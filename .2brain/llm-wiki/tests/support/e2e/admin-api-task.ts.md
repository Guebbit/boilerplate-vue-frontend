---
source: tests/support/e2e/admin-api-task.ts
source_sha256: 6b63778d18c65b1160c0422e20294fb8d58a83cf5cc3123fb6f1460913291cad
context_sha256: ff97eb664862d730690eb2774b703e9c946adf124791a6739e221bace29a349d
generated_at: 2026-12-14T08:46:30.610132+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/admin-api-task.ts

## Purpose
Node-side Cypress tasks for making backend API calls outside the browser. Because a plain `fetch` shares nothing with the page, it leaves the key the page holds in `sessionStorage` untouched. It exists so fixtures can provision spec subjects with the shared admin key, and so "guest" checks can truly carry no credential.

## Key elements
- `AdminApiRequest` – request shape: `apiUrl`, `path`, `method`, `adminKey`, optional JSON `body`.
- `adminApi(request)` – the `adminApi` Cypress task. It sends one call with `Authorization: Bearer <adminKey>` and resolves the unwrapped `data` payload. A body-less answer resolves to `null`, because Cypress fails a task that resolves `undefined`.
- `guestApi({ apiUrl, path, method?, headers? })` – the Cypress task for a call with no credential. `method` defaults to `GET`. It resolves `{ status, body, headers }`. `body` is `null` if the answer isn't JSON, and header names are lower-cased. Given `headers` are sent as-is (e.g. `Accept-Language`).
- `forgetAdminTokens()` – a no-op returning `null`.
- `sendWith` (internal) – performs the fetch with JSON headers and the bearer token. Non-`GET` requests get a fresh `Idempotency-Key` (`randomUUID()`).
- `unwrap` (internal) – reads the text body, parses it as JSON if non-empty, and throws on a non-OK status. The error message includes the status, `title`, `detail` and any `errors`.

## Relationships
- `cypress.config.ts` registers these functions as tasks (`adminApi`, and the others by their export names). Per the header comment, `forgetAdminTokens` is a no-op so that `cypress.config.ts` is the same on every tier.

## Notes
- The `Idempotency-Key` is sent on every write. The do-not-retry routes (refund, ship, stock receipt and adjustment) refuse a request without one, and other routes ignore it.
- Errors deliberately include the refusal's `errors` payload, since a bare status text such as "Unprocessable Entity" doesn't say what was refused.
- `forgetAdminTokens` does nothing on the empty tier because it signs in with the shared admin key alone and keeps no bearer.
- `guestApi` uses Node `fetch` rather than `cy.request`, which would carry the browser's session cookie in cookie mode.
- `unwrap` treats an empty response body (e.g. 204, or the 202 from `POST /tasks`) as having no payload.
