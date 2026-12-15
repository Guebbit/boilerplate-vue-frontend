---
source: tests/e2e/specs/journeys/fr6-too-many-attempts.cy.ts
source_sha256: 343a80b1c0763fa377f0fe49b6beaf7f3257a9e93005162a1cb7ef44277f9abf
context_sha256: 2847e9b256a74efdad00769d1700151d32a0c8344a2854ebad556f1ab993f633
generated_at: 2026-12-14T11:49:50.695133+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/fr6-too-many-attempts.cy.ts

## Purpose
Cypress journey spec for FR6: when a user keeps entering the wrong password and the backend's rate limit refuses them with a 429, the login form must say the budget is spent. It must not keep showing "wrong password". The user must stay on the login page with the email still typed, and a later honest attempt must succeed once the budget is back. It requires the `account` module (`// requires-module: account`).

## Key elements
- `RATE_LIMITED`: a stubbed 429 response built with `rejectEnvelope(429, 'RATE_LIMITED', 'Too many requests. Try again shortly.')`. It mirrors the backend's `refuse` rate-limit middleware.
- `attemptLogin(email, password)`: clears and fills the `[type=email]` and `[type=password]` fields, then submits the `form`. It doesn't expect a page change.
- `describe('FR6 · Too many attempts')`: its `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en/login`.
- The single test runs three steps:
  1. A real wrong-password attempt. It captures the text of `[data-test=login-error]`.
  2. An intercept of `POST **/account/login` returning `RATE_LIMITED` plus a `retry-after: 60` header. It asserts the error contains the rate-limit sentence and does not contain the earlier wrong-password text. It also asserts the path is still `/en/login`, the email is still filled, and `#login-page` exists.
  3. A pass-through intercept (`request.continue()`) followed by a correct login. It asserts the URL no longer includes `/login` and `[data-test=nav-login-link]` is gone.

## Relationships
- `tests/support/e2e/envelope.ts`: supplies `rejectEnvelope`, which builds the stubbed 429 response. The spec spreads its result, including its `headers`, into the intercept response.
- `tests/support/problem-stub.ts`: not imported here. The header comment names `rejectResponse` as the source of the problem-details shape (`title`, `detail`, `errors` with a `RATE_LIMITED` item) that the stub reproduces.

## Notes
- The 429 is stubbed on purpose. The backend's own tests cover the real budget, and spending it for real would carry over to later specs on a live backend. Only the response shape is meant to be realistic.
- The `Retry-After` header is added in the intercept because `express-rate-limit` sends it.
- The pass-through intercept in the last step replaces the 429 stub, so the final login reaches the real backend.
- The spec relies on custom Cypress commands defined elsewhere: `cy.restore()`, `cy.accountOf('user')` and `cy.step()`.
