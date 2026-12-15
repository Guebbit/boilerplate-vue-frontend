---
source: tests/support/e2e/login-challenge.ts
source_sha256: 9b6efbba4c04e07b56161c2b344aa0d3aa6d03dbbdd21870aefe893b077c531e
context_sha256: 0bc491140672105006326eeb03b655082ee0a3c05b32af13d7fc1e51cd877b51
generated_at: 2026-12-14T11:58:39.789591+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/login-challenge.ts

## Purpose
Provides a Cypress E2E helper that completes the two-factor (TOTP) challenge page during login. It generates the code an authenticator app would show for a given secret, so tests can get past 2FA without manual steps.

## Key elements
- `answerChallengePage(totpSecret: string)`: the only export.
  - It asserts that `#two-factor-challenge-page` exists.
  - It reads the `apiUrl` Cypress env value with `cy.env`.
  - It runs the `loginTotpCode` Cypress task with `{ secret, apiUrl }` to get a code.
  - It types the code into `[data-test=two-factor-challenge-code] input`.
  - It clicks `[data-test=two-factor-challenge-submit]`.

## Relationships
- The neighbors `src/modules/account/tests/e2e/auth.cy.ts`, `tests/e2e/specs/journeys/at11-a-staff-member-walks-away.cy.ts` and `tests/e2e/specs/journeys/op11-a-moderator-bans-a-customer.cy.ts` are listed as graph neighbors of this file. They are the likely consumers that need to pass a 2FA challenge during login.
- `tests/support/e2e/commands.ts` is also a graph neighbor. This file's content doesn't show how the two connect.
- It depends on a `loginTotpCode` task that must be registered on the Cypress side (the task handler isn't in this file) and on the `apiUrl` env value.

## Notes
- The TOTP code comes from a Cypress task (`loginTotpCode`), not from code in this file. The task receives `apiUrl` along with the secret, so the code may depend on the API environment. The file doesn't show how.
- `totpSecret` is expected to be the account's base32 authenticator secret.
- The helper assumes the browser is already on the challenge page, and it fails if `#two-factor-challenge-page` is absent.
- `apiUrl` is converted with `String(...)` before it is passed to the task.
