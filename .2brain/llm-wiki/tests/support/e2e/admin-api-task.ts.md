---
source: tests/support/e2e/admin-api-task.ts
source_sha256: 6b02b5ccdc006713e996af02be8f0f232bcf38de27a920153910ed8e4f427d7e
context_sha256: 301f45f42dcb2ea859a0cfb05043cfddbf3d5a3764e57f0959fbd6397ae6ecb4
generated_at: 2026-12-14T11:55:43.675335+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/admin-api-task.ts

## Purpose
Provides the Cypress Node-side tasks that make authenticated (and unauthenticated) calls to the backend API. They run outside the browser, so a plain `fetch` carries no browser cookie jar. This leaves the page's refresh cookie, and which session counts as "current", untouched. They provision the subjects a visibility spec needs.

## Key elements
- `AdminApiRequest`: the task input. It holds `apiUrl`, `path`, `method`, `email`, `password`, an optional `totpSecret` (for staff accounts that face a 2FA challenge) and an optional JSON `body`.
- `adminApi(request)`: the main Cypress task. It logs in as the account, sends the call with a `Bearer` token, and resolves the unwrapped `data` payload. A body-less answer such as a DELETE resolves to `null`, because Cypress fails a task that returns `undefined`.
- `guestApi({ apiUrl, path, method?, headers? })`: a Cypress task that makes a call with no credential. It resolves `{ status, body, headers }`. `body` is `null` when the answer is not JSON, and header names are lower-cased.
- `forgetAdminTokens()`: clears the cached staff bearers and returns `null`. It is called when the backend data is restored.
- `unwrap` (internal): parses the response body and throws on a non-OK status. The error message includes the status, `title`, `detail` and any `errors`.
- `loginTokens` and `login` (internal): `POST /account/login` with `transport: 'bearer'`. If `mfaRequired` is set and a `totpSecret` is available, they complete `POST /account/login/2fa`. A 422 on the 2FA step is retried once with a fresh code.
- `sendWith` (internal): performs the fetch with the bearer token. Every non-GET request gets a fresh `Idempotency-Key` (`randomUUID`).
- `staffTokens` (internal): a `Map` that caches staff bearers per `apiUrl|email`.

## Relationships
- `cypress.config.ts` registers `adminApi` as a task.
- `scripts/e2e/totp.ts` supplies `loginTotpCodeFor(totpSecret, apiUrl)`, which mints the code for the staff 2FA step.

## Notes
- Customer logins happen on every call. Staff logins (those with a `totpSecret`) are cached, because the backend accepts a TOTP code only once per 30-second step. Signing in on every call would otherwise make a spec wait for the clock.
- A cached staff bearer that gets a 401 triggers one fresh login and one retry.
- The cache is only cleared by `forgetAdminTokens`, which a database restore (`cy.restore()`) should trigger. A restore ends every session.
- Customer tokens are not cached, since `cy.restore()` invalidates earlier tokens. The file's own rationale is that the extra round-trip costs little against an in-memory backend, and a stale-token retry path would cost more to maintain.
- `guestApi` exists because `cy.request` would send the browser's session cookie in cookie mode, so a "guest" check made through it would not really be a guest.
- When login returns no `token`, the code falls back to `sessionToken` (cookie mode), and then to an empty string.
