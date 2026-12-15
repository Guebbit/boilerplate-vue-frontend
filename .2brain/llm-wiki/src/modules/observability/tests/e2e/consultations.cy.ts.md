---
source: src/modules/observability/tests/e2e/consultations.cy.ts
source_sha256: 8dbf235574cb8cc1e9c969a659f3af5e7968fd2a0b6a6ab1b12e030920092af7
context_sha256: 4d12ccdc707161f014ff4cdb5f91eada693a7569d14671d98ba1b0937a34a338
generated_at: 2026-12-14T11:06:08.796950+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/tests/e2e/consultations.cy.ts

## Purpose
A Cypress end-to-end spec for the "Who opened my data" section of the profile page, run against the real API. It checks that when a staff member opens a customer's record, the customer's profile lists that visit with a purpose but without identifying the staff member, and that other users see nothing.

## Key elements
- `reloadUntilRow(attempts)`: Intercepts `GET **/account/consultations*`, reloads the page, and waits for the response. If `items` is empty and attempts remain, it recurses with `attempts - 1`. This is needed because the audit write happens after the request that causes it, so the first read can come first.
- `describe('Who opened my data')`: The suite. Its `beforeEach` visits `/en` and calls `cy.restore()`.
- Test 1, "lists a staff visit with its purpose, never the staff member":
  - Fetches the customer's own account with `cy.apiAs('user', 'GET', '/account')`.
  - Has `admin` call `GET /users/{id}`, which mimics the users page opening the record.
  - Logs in as `user` with `cy.loginAs`, visits `/en/profile`, and calls `reloadUntilRow(10)`.
  - Asserts at least one `[data-test=consultation-row]` exists.
  - Asserts `[data-test=profile-consultations]` does not contain the admin's email.
- Test 2, "lists nothing on the profile of someone nobody opened": Logs in as `editor`, visits `/en/profile`, and asserts `[data-test=consultations-empty]` exists and no `consultation-row` exists.

## Relationships
- Imports `seedAccount` from `tests/support/e2e/scenario.ts` and uses `seedAccount('admin').email` to get the seeded admin's email for the "never the staff member" assertion.

## Notes
- The retry only reloads when the response has zero items, at most 10 extra times. If the row never appears, the later `should('have.length.gte', 1)` assertion fails.
- The `user`, `admin` and `editor` roles are seeded accounts, and the spec assumes `cy.restore()` resets state between tests. `cy.restore`, `cy.apiAs` and `cy.loginAs` are custom Cypress commands that are not defined in this file.
