---
source: tests/e2e/specs/journeys/at10-the-last-administrator-removes-itself.cy.ts
source_sha256: 919a984254d0531cc96feea91ad53a9aebe4facf77ef07a012b4f3414be532ab
context_sha256: 8962b51e2f00a5513a690aa856a94325c399e1e75638f9b8eabc05b559409f7c
generated_at: 2026-12-14T11:47:43.132689+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/at10-the-last-administrator-removes-itself.cy.ts

## Purpose
Cypress end-to-end story "AT10" that pins the lock-out which follows when the tenant's only administrator deactivates its own account. By decision there is no guard and no in-app repair (a locked-out tenant is fixed in the database by a technician). The test asserts the lock-out and nothing beyond it. It is tagged `// requires-module: account, api-keys, users`.

## Key elements
- `describe('AT10 · The last administrator removes itself')`: the suite. `beforeEach` visits `/en`, calls `cy.restore()` to reset state, then visits `/en` again.
- A single `it` that runs the whole journey in `cy.step(...)` stages:
  1. The admin opens `/en/users/<id>`, clicks `user-manage-access`, unchecks `user-access-active` and continues.
  2. It sees `user-access-self-warning` and confirms. The intercepted `POST /users/:id/deactivate` (`@saveAccess`) must return 200.
  3. The next visit to `/en/users` lands on `#login-page`. Logging in with the admin's own credentials fails: `login-error` is shown and the URL stays on `/login`.
  4. As `moderator`, `/en/api-keys` is turned back (`isTurnedBack`).
  5. The moderator's `POST /users/:customerId/assign-role` with `role: 'admin'` returns 403, and the customer still has no `role`.
  6. On the admin's page, `user-go-to-edit` and `user-manage-access` do not exist. The moderator's `POST /users/:adminId/activate` returns 403, and the admin's `active` stays `false`.

## Relationships
- `tests/support/e2e/harness.ts`: provides `loginDevice` (logs a role in as a device) and `requestAsDevice` (sends raw API requests as that device). The test uses them to check the 403 responses directly.
- `tests/support/e2e/steps.ts`: provides `isTurnedBack`, which asserts that a page is refused to the current user.

## Notes
- The file exercises both the UI (hidden controls, redirects) and the API (403s), so a hidden button can't mask a permission that is actually open.
- The rule it relies on is that only a holder of `assign:Role` can hand out roles, and only a role manager can change an account that holds a role.
- The test is destructive: the administrator ends up permanently deactivated, so it depends on `cy.restore()` in `beforeEach` to reset state.
- Besides the imported helpers, it calls custom Cypress commands (`cy.restore`, `cy.step`, `cy.accountInRole`, `cy.accountOf`, `cy.loginAs`, `cy.apiAs`) that are not defined in this file.
